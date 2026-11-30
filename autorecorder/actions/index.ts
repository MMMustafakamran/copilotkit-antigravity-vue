/**
 * Page id -> action. Pages not listed run the standard prompt-and-reply take.
 * Google Antigravity + Vue. Only working pages are filmed; a take that fails is not delivered.
 */
import { type ActionContext, type PageActionHandler, type PageRecordConfig } from '../core/types';
import { runStandardAction } from '../core/actions';
import { type Page } from 'playwright';

import { waitForPageReady } from '../core/page-ready';
import {
  runFrontendToolsAction,
  runGovernedActionsAction,
  runHeadlessInterruptAction,
  runHeadlessThreadsAction,
  runHeadlessUiAction,
  runHitlAction,
  runMcpAppsAction,
  runThreadsDrawerAction,
  runUseInterruptAction,
} from './antigravity.actions';

/** Keys are page ids from `config/pages.config.ts`. Doctor flags any orphans. */
export const ACTION_MAP: Record<string, PageActionHandler> = {
  'frontend-tools': runFrontendToolsAction,
  'headless-ui': runHeadlessUiAction,
  'threads-drawer': runThreadsDrawerAction,
  'headless-threads': runHeadlessThreadsAction,
  'mcp-apps': runMcpAppsAction,
  hitl: runHitlAction,
  'use-interrupt': runUseInterruptAction,
  'headless-interrupts': runHeadlessInterruptAction,
  'governed-actions': runGovernedActionsAction,
};

/** Pages with no standard chat input: wait on what they do have, not the 30s input timeout. */
const READY_SELECTOR: Record<string, string> = {
  'headless-ui': 'input[aria-label="Message"]',
};

export async function executePageAction(
  page: Page,
  config: PageRecordConfig,
  rootPath: string,
  ctx: ActionContext,
): Promise<void> {
  // Vite serves modules lazily, so markup can be on screen before anything is wired to it.
  if (!config.docOnly) await waitForPageReady(page, { label: config.id, inputSelector: READY_SELECTOR[config.id] });

  const handler = ACTION_MAP[config.id] ?? runStandardAction;
  await handler(page, config, rootPath, ctx);
}
