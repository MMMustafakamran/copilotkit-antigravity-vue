# copilotkit-antigravity-vue: CopilotKit docs QA (Google Antigravity, Vue)

QA harness for https://docs.copilotkit.ai/vue/google-antigravity. Every reachable doc page has a route in a real Vue 3 + Vite app with the doc's snippets pasted **verbatim**; every page that works as documented gets a clip of a reader following it. Defects are listed in [FINDINGS.md](FINDINGS.md). The only allowed edits are marked `CHANGED:`, `ADDED:` or `HARNESS`.

## Layout

```
backend/         Google Antigravity agents over AG-UI (FastAPI, uv): main.py 8531 (quickstart agent, also the chat pages),
                 genui_main.py 8532, shared_state_main.py 8533, interact_main.py 8534
my-copilot-app/  Vite app (5170), one root per doc page (src/App.vue routes by path, src/pages/<Page>App.vue);
                 runtimes server.antigravity.ts 8530, server.chat.ts 8535, server.genui.ts 8536, server.state.ts 8537,
                 server.interact.ts 8538, server.threads.ts 8539 (CopilotKit Intelligence); the quickstart's own server.ts
autorecorder/    clip recorder (config/pages.config.ts, actions/); films only ✅ pages
doc-snapshot/    docs snapshot used by the drift check
assignment.json  per-page status, findings and clip links
start-all.sh     starts every server on the harness ports (never 3000 / 8000)
```

## Run

1. `backend/.env`: `GEMINI_API_KEY=...`; for the threads pages `my-copilot-app/.env.intelligence`: `CPK_INTELLIGENCE_API_KEY=...` (see `.env.example`). The doc's agents read `os.environ["GEMINI_API_KEY"]`, so the agent servers don't start without it.
2. `cd backend && uv sync`, `cd my-copilot-app && npm install`, `cd autorecorder && npm ci`, then `bash start-all.sh`.
3. Open http://localhost:5170/quickstart or http://localhost:5170/<route>.
4. Probe pages headless: `cd autorecorder && npx tsx ../.qa/tools/probe.mts <page-id>...`; film a working page: `npm run record -- --pages=<page-id>`.
