// HARNESS (chat group): copy of server.antigravity.ts on its own port (8535) so the chat pages' agent ids resolve.
// The docs never show how to register an Antigravity agent for Vue (FINDINGS.md #9). Agent ids are the ones the
// pages use ("my-agent": prebuilt-components / headless-ui, "sales": programmatic-control, "default": slots, inspector),
// all pointed at this repo's quickstart Antigravity backend (../backend, :8531).
import { createServer } from "node:http";
import { HttpAgent } from "@ag-ui/client";
import { CopilotRuntime } from "@copilotkit/runtime/v2";
import { createCopilotNodeListener } from "@copilotkit/runtime/v2/node";

const url = process.env.AGENT_URL ?? "http://localhost:8531";
const runtime = new CopilotRuntime({
  agents: {
    default: new HttpAgent({ url }),
    "my-agent": new HttpAgent({ url }),
    sales: new HttpAgent({ url }),
  },
});

const port = Number(process.env.PORT ?? 8535); // HARNESS: chat runtime port

createServer(
  createCopilotNodeListener({
    runtime,
    basePath: "/api/copilotkit",
    cors: true,
  }),
).listen(port, () => {
  console.log(`Copilot Runtime (chat group) listening at http://localhost:${port}/api/copilotkit`);
});
