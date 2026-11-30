#!/usr/bin/env bash
# HARNESS: starts Google Antigravity + Vue on its harness ports (QA-RULES §4: never 3000/8000).
#   8531 quickstart Antigravity agent (backend/main.py; React quickstart: 8000), also the chat pages' agent
#   8532 genui pages (backend/genui_main.py: /tool-rendering, /default)
#   8533 shared-state pages (backend/shared_state_main.py)
#   8534 interact pages (backend/interact_main.py: /hitl, /interrupt, /subagents)
#   8530 runtime server.antigravity.ts (HttpAgent -> :8531; doc: 8200). The Vue quickstart registers only a
#        BuiltInAgent, never an Antigravity agent (FINDINGS.md #9).
#   8535 chat runtime · 8536 genui runtime · 8537 shared-state runtime · 8538 interact runtime
#   8539 threads runtime (server.threads.ts, CopilotKit Intelligence)
#   5170 Vite (doc: 5173)
# Keys: backend/.env (GEMINI_API_KEY), my-copilot-app/.env.intelligence (CPK_INTELLIGENCE_API_KEY). Names in .env.example.
# The backend uses --env-file because the doc's .env is never loaded.
cd "$(dirname "$0")"
mkdir -p logs
touch backend/.env
: "${AGENT_URL:=http://localhost:8531}"

(cd backend && uv run --env-file .env uvicorn main:app --port 8531 > ../logs/backend-8531.log 2>&1) &
(cd backend && uv run --env-file .env uvicorn genui_main:app --port 8532 > ../logs/backend-8532.log 2>&1) &
(cd backend && uv run --env-file .env uvicorn shared_state_main:app --port 8533 > ../logs/backend-8533.log 2>&1) &
# HARNESS: --with httpx because agents/subagents.py imports httpx and the doc's install never adds it (FINDINGS.md #47).
# HARNESS: agents/_common.py (never published) defaults to /data/ws, not writable on CI runners.
mkdir -p backend/.antigravity-data/ws backend/.antigravity-data/sessions
(cd backend && ANTIGRAVITY_WORKSPACE="$PWD/.antigravity-data/ws" ANTIGRAVITY_SAVE_DIR="$PWD/.antigravity-data/sessions" uv run --with httpx --env-file .env uvicorn interact_main:app --port 8534 > ../logs/backend-8534.log 2>&1) &

cd my-copilot-app
(PORT=8530 AGENT_URL="$AGENT_URL" npx tsx server.antigravity.ts > ../logs/runtime-8530.log 2>&1) &
(PORT=8535 npx tsx server.chat.ts > ../logs/runtime-8535.log 2>&1) &
(PORT=8536 npx tsx server.genui.ts > ../logs/runtime-8536.log 2>&1) &
(PORT=8537 npx tsx server.state.ts > ../logs/runtime-8537.log 2>&1) &
(PORT=8538 npx tsx server.interact.ts > ../logs/runtime-8538.log 2>&1) &
(PORT=8539 npx tsx server.threads.ts > ../logs/runtime-8539.log 2>&1) &
(npm run dev > ../logs/vite-5170.log 2>&1) &
wait
