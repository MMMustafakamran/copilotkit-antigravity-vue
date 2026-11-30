/**
 * Page-specific takes for Google Antigravity + Vue. Pages not listed in `actions/index.ts`
 * run the standard take (send the page's prompt, wait for the reply).
 */
import { type Page } from 'playwright';
import { type PageActionHandler, type PageRecordConfig } from '../core/types';
import { runStandardAction, sendPrompt, waitForAgentResponseCompletion } from '../core/actions';
import { sleep } from '../core/overlays/cursor';
import { glideClick, glideTo } from '../core/glide-click';

/** Send the prompt, then wait for `text` to show (or give up after `ms`). */
async function promptAndWaitFor(page: Page, config: PageRecordConfig, text: RegExp, ms: number): Promise<boolean> {
  await sendPrompt(page, config.prompt, { timeoutMs: 15000 });
  const el = page.getByText(text).first();
  const ok = await el.waitFor({ state: 'visible', timeout: ms }).then(() => true).catch(() => false);
  if (ok) await glideTo(page, el, 3000);
  return ok;
}

const shows = (el: ReturnType<Page['locator']>, state: 'visible' | 'hidden', timeout: number) =>
  el.waitFor({ state, timeout }).then(() => true).catch(() => false);

/** Frontend Tools: the agent calls filter_incidents and "Current filter" changes. */
export const runFrontendToolsAction: PageActionHandler = async (page, config, _root, ctx) => {
  const label = page.getByText(/Current filter:/).first();
  const msgCount = await sendPrompt(page, config.prompt, { timeoutMs: 15000 });
  const changed = await page
    .waitForFunction(() => !/Current filter: all\b/.test(document.body.innerText), null, { timeout: 60000 })
    .then(() => true)
    .catch(() => false);
  if (!changed) ctx.fail('filter_incidents never ran: "Current filter" stayed "all".');
  try {
    await waitForAgentResponseCompletion(page, 2500, msgCount);
  } catch (e) {
    ctx.warn(`Reply did not complete cleanly: ${String(e).slice(0, 160)}`);
  }
  await glideTo(page, label, 3000);
  await sleep(1500);
};

/** Fully Headless UI: the doc's own <input aria-label="Message"> + Send button, replies as <article data-role>. */
export const runHeadlessUiAction: PageActionHandler = async (page, config, _root, ctx) => {
  await sendPrompt(page, config.prompt, {
    inputSelector: 'input[aria-label="Message"]',
    submitSelector: 'button[type="submit"]',
    messageSelector: 'article[data-role="assistant"]',
    timeoutMs: 15000,
  });
  const ok = await page
    .waitForFunction(
      () => [...document.querySelectorAll('article[data-role="assistant"]')].some((a) => (a.textContent ?? '').trim().length > 2),
      null,
      { timeout: 60000 },
    )
    .then(() => true)
    .catch(() => false);
  if (!ok) ctx.fail('No assistant reply rendered in the headless chat');
  else await glideTo(page, page.locator('article[data-role="assistant"]').last(), 3000);
};

/** Human in the Loop: the time picker card appears in the chat; pick a slot and let the reply land. */
export const runHitlAction: PageActionHandler = async (page, config, _root, ctx) => {
  if (!(await promptAndWaitFor(page, config, /Pick a time/, 90000))) return ctx.fail('No time picker card showed up');
  const slot = page.getByRole('button', { name: /Tomorrow/ }).first();
  if (await slot.isVisible().catch(() => false)) {
    const before = await page.evaluate(() => document.body.innerText.length);
    await glideClick(page, slot);
    let last = before;
    let stable = 0;
    let grew = false;
    for (let i = 0; i < 90 && stable < 5; i++) {
      await sleep(1000);
      const n = await page.evaluate(() => document.body.innerText.length).catch(() => last);
      if (n > before + 20) grew = true;
      stable = grew && n === last ? stable + 1 : 0;
      last = n;
    }
    if (!grew) ctx.warn('No agent reply after picking a time');
    await sleep(2000);
  }
};

/** useInterrupt: the doc's MeetingPicker shows in the chat; pick the slot. */
export const runUseInterruptAction: PageActionHandler = async (page, config, _root, ctx) => {
  if (!(await promptAndWaitFor(page, config, /Pick a time for/, 90000))) return ctx.fail('No meeting picker showed up');
  const slot = page.getByRole('button', { name: 'Tomorrow at 09:00' }).first();
  if (await slot.isEnabled().catch(() => false)) {
    await glideClick(page, slot);
    await sleep(10000);
  }
};

/** Headless Interrupts: the doc's HeadlessApprovalPanel shows the reason outside the chat; click Approve. */
export const runHeadlessInterruptAction: PageActionHandler = async (page, config, _root, ctx) => {
  await sendPrompt(page, config.prompt, { timeoutMs: 15000 });
  const approve = page.getByRole('button', { name: 'Approve', exact: true }).first();
  if (!(await shows(approve, 'visible', 90000))) return ctx.fail('The headless approval panel never appeared');
  await glideTo(page, approve, 2500);
  await glideClick(page, approve);
  await sleep(10000);
};

/** Governed Actions: the approval card is the feature, not a text reply: wait for it, then approve. */
export const runGovernedActionsAction: PageActionHandler = async (page, config, _root, ctx) => {
  await sendPrompt(page, config.prompt, { timeoutMs: 20000 });
  const btn = page.locator('button:has-text("Approve and run")').first();
  if (!(await shows(btn, 'visible', 90000))) return ctx.fail('No approval card rendered');
  await glideTo(page, btn, 1200);
  await glideClick(page, btn);
  await sleep(8000);
};

/** MCP Apps: the MCP App frame (Excalidraw) in the chat is the feature; the model may answer with no text. */
export const runMcpAppsAction: PageActionHandler = async (page, config, _root, ctx) => {
  await sendPrompt(page, config.prompt, { timeoutMs: 15000 });
  const frame = page.locator('iframe').last();
  if (!(await shows(frame, 'visible', 120000))) return ctx.fail('The MCP App frame never appeared in the chat.');
  await sleep(8000); // the drawing fills in
  await glideTo(page, frame, 4000);
  await sleep(6000); // an optional text reply after the tool call
};

// Threads pages (CopilotKit Intelligence, my-copilot-app/server.threads.ts on 8539). Threads are per user
// and persist between runs, so older rows can already be listed.
const DRAWER_ROW = 'copilotkit-threads-drawer li[role="option"][data-thread-id]';
const promptHead = (config: PageRecordConfig) => config.prompt.slice(0, 24);

/** Threads Drawer: chat once, the thread is listed, New Conversation resets the chat, the row replays it. */
export const runThreadsDrawerAction: PageActionHandler = async (page, config, root, ctx) => {
  await page.locator('copilotkit-threads-drawer').first().waitFor({ state: 'attached', timeout: 30000 }).catch(() => {});
  await sleep(3000); // the drawer loads its list
  const rowsBefore = await page.locator(DRAWER_ROW).count();
  await runStandardAction(page, config, root, ctx);
  const listed = await page
    .waitForFunction(
      (n) =>
        (document.querySelector('copilotkit-threads-drawer')?.shadowRoot?.querySelectorAll('li[role="option"][data-thread-id]').length ?? 0) > n,
      rowsBefore,
      { timeout: 45000, polling: 500 },
    )
    .then(() => true)
    .catch(() => false);
  if (!listed) return ctx.fail('The Threads Drawer did not list the new conversation.');
  await sleep(4000); // the thread name fills in
  await glideTo(page, page.locator(DRAWER_ROW).first(), 2000);
  await glideClick(page, page.getByText('New Conversation', { exact: true }).first());
  const userBubble = page.getByText(config.prompt, { exact: false }).first();
  if (!(await shows(userBubble, 'hidden', 15000))) ctx.fail('"New Conversation" did not reset the chat.');
  await sleep(2500);
  const mine = page.locator(DRAWER_ROW).filter({ hasText: promptHead(config) });
  await glideClick(page, (await mine.count()) > 0 ? mine.first() : page.locator(DRAWER_ROW).first());
  if (!(await shows(userBubble, 'visible', 20000))) ctx.fail('Selecting the thread in the drawer did not replay its conversation.');
  await sleep(2500);
  // The page's own "New conversation" toolbar button (useCopilotChatConfiguration().startNewThread()).
  await glideClick(page, page.getByRole('button', { name: 'New conversation', exact: true }).first());
  if (!(await shows(userBubble, 'hidden', 15000))) ctx.fail('The own "New conversation" button did not reset the chat.');
  await sleep(3000);
};

/** Headless Threads: chat once, the useThreads list shows it, selecting another row switches the chat, and back. */
export const runHeadlessThreadsAction: PageActionHandler = async (page, config, root, ctx) => {
  await runStandardAction(page, config, root, ctx);
  // The doc's ThreadSidebar: <li><button>{name}</button><button>Rename</button><button>Archive</button><button>Delete</button></li>
  const rows = page.locator('li:has(> button:text-is("Rename")) > button:first-child');
  if (!(await shows(rows.first(), 'visible', 45000))) return ctx.fail('The chat ran, but the useThreads list shows no threads.');
  await sleep(4000); // the thread name fills in
  const userBubble = page.getByText(config.prompt, { exact: false }).first();
  const other = rows.filter({ hasNotText: promptHead(config) });
  if ((await other.count()) > 0) {
    await glideClick(page, other.first());
    if (!(await shows(userBubble, 'hidden', 20000))) ctx.fail('Selecting another thread did not switch the chat.');
    await sleep(3000);
  }
  const mine = rows.filter({ hasText: promptHead(config) });
  await glideClick(page, (await mine.count()) > 0 ? mine.first() : rows.first());
  if (!(await shows(userBubble, 'visible', 20000))) ctx.fail('Selecting the thread did not replay its conversation.');
  await sleep(4000);
};
