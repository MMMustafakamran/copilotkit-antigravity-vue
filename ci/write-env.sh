#!/usr/bin/env bash
# CI only: writes this repo's env files from the job's secrets (never logged). Called by the
# generated .github/workflows/daily.yml; this file is the repo-specific part of that workflow.
# The doc's agents read GEMINI_API_KEY (os.environ["GEMINI_API_KEY"]); GOOGLE_API_KEY is accepted as the same key.
# CPK_INTELLIGENCE_API_KEY reaches the threads runtime (my-copilot-app/server.threads.ts) as a job env var.
set -eu
key="${GEMINI_API_KEY:-${GOOGLE_API_KEY:-}}"
if [ -n "$key" ]; then
  printf 'GEMINI_API_KEY=%s\n' "$key" > backend/.env
else
  : > backend/.env
  echo "::warning::secret GEMINI_API_KEY / GOOGLE_API_KEY is not set; the doc's Antigravity agents read os.environ[\"GEMINI_API_KEY\"] and stop at import, so every agent page fails"
fi
[ -n "${CPK_INTELLIGENCE_API_KEY:-}" ] || echo "::warning::secret CPK_INTELLIGENCE_API_KEY is not set; the threads pages will fail"
