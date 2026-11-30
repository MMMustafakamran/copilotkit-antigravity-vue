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
  - **8530**: runtime (my-copilot-app/server.openai.ts, one runtime per path prefix)
  - **8531**: agent for the guide pages (backend/main.py)
  - **8532**: page agents: chat (backend/pages_chat.py)
  - **8534**: page agents: generative UI (backend/genui/app.py)
  - **8535**: the Vue quickstart's own server.ts (quickstart route only)
  - **8536**: page agents: shared state, HITL, sub-agents (backend/interact/app.py)
- Keys: `OPENAI_API_KEY`, `CPK_INTELLIGENCE_API_KEY`. Names in `.env.example`; values in gitignored env files locally and GitHub secrets in CI. Never print or commit them.
- No Gemini key yet: Antigravity runs only on Gemini, so agent pages fail until a GOOGLE_API_KEY / GEMINI_API_KEY secret is added; not filmed until then.
- The doc's ports 5173 / 8200 / 8000 are overridden. Page agents take 8132–8139; the runtime is one CopilotRuntime per path prefix (`/<page>/api/copilotkit`).
- The Vue quickstart has no Vue steps or Python agent (FINDINGS #1): the runtime's `HttpAgent`s (`default`, `openai_agent`) and the agents behind them are harness wiring; the finding stands.
- `vite` dev never type-checks: `vue-tsc` / `vite build` errors are build-only findings.
- Start everything: `bash start-all.sh`. Recorder: `autorecorder/` (`npm run record -- --pages=<id>`, `doctor`); `autorecorder/core/` is generated, never edited here.
- `assignment.json` is the single record per page: status, findings, and for a working page its clip.

## Working from this repo alone

The rules mention files of the pipeline workspace (`registry.json`, `2-shared/qa-kit/sync.sh`, `registry.py`, `3-output/`). Without that workspace:
- Shared tools are in `.qa/`: `python .qa/pages/deliver.py`, `node .qa/tools/drift.mjs`, `npx tsx ../.qa/tools/probe.mts` (from `autorecorder/`).
- Put downloaded CI runs and approved clips in `out/<YYYY-MM-DD>/runs/` and `out/<YYYY-MM-DD>/deliver/` (gitignored), in place of `3-output/<date>/`.
- Ports, CI settings, the rules and `autorecorder/core/` are set in the pipeline workspace: never edit them here; ask the owner.
