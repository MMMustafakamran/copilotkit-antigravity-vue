# Google Antigravity + vue harness

<!-- GENERATED from registry.json by 2-shared/qa-kit/registry.py. Do not edit: change the registry entry. -->

Docs QA harness for CopilotKit + Google Antigravity (vue): https://docs.copilotkit.ai/vue/google-antigravity. One route per doc page, doc code verbatim, one clip per working page. The goal is to find doc defects; fixes that hide one are banned.

## Rules

`.qa/` is the vendored copy of the shared tooling and rules (written by the sync script; never edit it here). Only the core is always loaded; open the pack for the job at hand.

@.qa/rules/CORE.md

- Building or changing a page, probing, findings: [.qa/rules/packs/build.md](.qa/rules/packs/build.md)
- Recorder actions and clips: [.qa/rules/packs/clip.md](.qa/rules/packs/clip.md)
- Doc drift and versions: [.qa/rules/packs/drift.md](.qa/rules/packs/drift.md)

Every clip is watched by a person before it is uploaded. Never review, score or summarise a recorded clip, and never build anything that does.

## This harness

- Ports (never 3000 / 8000):
  - **5170**: frontend (Vite)
  - **8530**: runtime my-copilot-app/server.antigravity.ts (quickstart, frontend tools, governed actions, webmcp)
  - **8531**: quickstart Antigravity agent (backend/main.py), also the chat pages
  - **8532**: genui pages agent (backend/genui_main.py: /tool-rendering, /default)
  - **8533**: shared-state pages agent (backend/shared_state_main.py)
  - **8534**: interact pages agent (backend/interact_main.py: /hitl, /interrupt, /subagents)
  - **8535**: chat runtime (my-copilot-app/server.chat.ts)
  - **8536**: genui runtime (my-copilot-app/server.genui.ts: /api, /tools, /mcp)
  - **8537**: shared-state runtime (my-copilot-app/server.state.ts)
  - **8538**: interact runtime (my-copilot-app/server.interact.ts, /<page>/api/copilotkit)
  - **8539**: threads runtime with CopilotKit Intelligence (my-copilot-app/server.threads.ts)
- Keys: `GEMINI_API_KEY`, `CPK_INTELLIGENCE_API_KEY`. Names in `.env.example`; values in gitignored env files locally and GitHub secrets in CI. Never print or commit them.
- No Gemini key in CI yet: the doc's agents read os.environ["GEMINI_API_KEY"] at import, so the four backends exit with KeyError and every agent page fails until a GEMINI_API_KEY secret is added; not filmed until then.
- The doc's ports 5173 / 8200 / 8000 are overridden. Backends 8531-8534, runtimes 8530 and 8535-8539.
- The Vue quickstart only registers a BuiltInAgent and never an Antigravity agent: every runtime's HttpAgent to the Antigravity backends is harness wiring; the finding stands.
- `vite` dev never type-checks: `vue-tsc` / `vite build` errors are build-only findings.
- Start everything: `bash start-all.sh`. Recorder: `autorecorder/` (`npm run record -- --pages=<id>`, `doctor`); `autorecorder/core/` is generated, never edited here.
- `assignment.json` is the single record per page: status, findings, and for a working page its clip.

## Working from this repo alone

The rules mention files of the pipeline workspace (`registry.json`, `2-shared/qa-kit/sync.sh`, `registry.py`, `3-output/`). Without that workspace:
- Shared tools are in `.qa/`: `python .qa/pages/deliver.py`, `node .qa/tools/drift.mjs`, `npx tsx ../.qa/tools/probe.mts` (from `autorecorder/`).
- Put downloaded CI runs and approved clips in `out/<YYYY-MM-DD>/runs/` and `out/<YYYY-MM-DD>/deliver/` (gitignored), in place of `3-output/<date>/`.
- Ports, CI settings, the rules and `autorecorder/core/` are set in the pipeline workspace: never edit them here; ask the owner.
