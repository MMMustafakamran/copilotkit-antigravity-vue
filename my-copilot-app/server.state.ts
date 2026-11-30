// HARNESS: runtime for the Vue shared-state pages (shared-state group), port 8537. Copy of server.antigravity.ts.
// No Vue page shows how to register an Antigravity agent (FINDINGS.md #9); HttpAgent -> ../backend/shared_state_main.py :8533.
// Agent ids come from the doc snippets: "workspace" (shared-state), "writer" (streaming),
// "default" (rendering-in-app and agent-readonly use the default agent).
import { createServer } from "node:http";
import { HttpAgent } from "@ag-ui/client";
import { CopilotRuntime } from "@copilotkit/runtime/v2";
import { createCopilotNodeListener } from "@copilotkit/runtime/v2/node";

const base = process.env.AGENT_URL ?? "http://localhost:8533"; // HARNESS: port 8533

const runtime = new CopilotRuntime({
  agents: {
    workspace: new HttpAgent({ url: `${base}/` }), // HARNESS
    default: new HttpAgent({ url: `${base}/` }), // HARNESS
    writer: new HttpAgent({ url: `${base}/writer` }), // HARNESS
  },
});

const port = Number(process.env.PORT ?? 8537);

createServer(
  createCopilotNodeListener({
    runtime,
    basePath: "/api/copilotkit",
    cors: true,
  }),
).listen(port, () => {
  console.log(`Copilot Runtime (shared-state group) listening at http://localhost:${port}/api/copilotkit`);
});
