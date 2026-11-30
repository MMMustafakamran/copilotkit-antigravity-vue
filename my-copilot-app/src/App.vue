<script setup lang="ts">
// HARNESS: one Vite app, one root per doc page, chosen by path (the docs' main.ts mounts ./App.vue).
// "/" keeps the original Frontend Tools root (pages/FrontendToolsApp.vue). Add one import + one route per page.
import FrontendToolsApp from "./pages/FrontendToolsApp.vue";
import PrebuiltComponentsApp from "./pages/PrebuiltComponentsApp.vue"; // chat
import SlotsApp from "./pages/SlotsApp.vue"; // chat
import HeadlessUiApp from "./pages/HeadlessUiApp.vue"; // chat
import InspectorApp from "./pages/InspectorApp.vue"; // chat
import SharedStateApp from "./pages/SharedStateApp.vue"; // shared state
import RenderingInAppApp from "./pages/RenderingInAppApp.vue"; // shared state
import AgentReadonlyApp from "./pages/AgentReadonlyApp.vue"; // shared state
// interact: async so a page whose doc import is missing (headless) only breaks its own route.
import { defineAsyncComponent } from "vue"; // interact
const lazy = (l: () => Promise<any>) => defineAsyncComponent(l); // HARNESS: async, so a page with a broken doc import only breaks its own route
const routes: Record<string, unknown> = {
  "/": FrontendToolsApp,
  "/quickstart": lazy(() => import("./App.quickstart.vue")), // HARNESS: the quickstart demo renders the file its IDE tab shows, not the Frontend Tools root
  "/hitl": lazy(() => import("./pages/HitlApp.vue")), // interact
  "/use-interrupt": lazy(() => import("./pages/UseInterruptApp.vue")), // interact
  "/headless-interrupts": lazy(() => import("./pages/HeadlessInterruptApp.vue")), // interact
  "/governed-actions": lazy(() => import("./pages/GovernedActionsApp.vue")), // interact
  "/webmcp": lazy(() => import("./pages/WebmcpApp.vue")), // interact
  "/subagents": lazy(() => import("./pages/SubagentsApp.vue")), // interact
  "/threads-drawer": lazy(() => import("./pages/ThreadsDrawerApp.vue")), // threads (async: a broken page only breaks its own route)
  "/headless-threads": lazy(() => import("./pages/HeadlessThreadsApp.vue")), // threads
  "/tool-based": lazy(() => import("./pages/ToolBasedApp.vue")), // genui
  "/tool-rendering": lazy(() => import("./pages/ToolRenderingApp.vue")), // genui
  "/mcp-apps": lazy(() => import("./pages/McpAppsApp.vue")), // genui

  "/prebuilt-components": PrebuiltComponentsApp, // chat
  "/slots": SlotsApp, // chat
  "/headless-ui": HeadlessUiApp, // chat
  "/inspector": InspectorApp, // chat
  "/shared-state": SharedStateApp, // shared state
  "/shared-state-rendering": RenderingInAppApp, // shared state
  "/shared-state-readonly": AgentReadonlyApp, // shared state
};
const Root = routes[location.pathname.replace(/\/$/, "") || "/"] ?? FrontendToolsApp;
</script>
<template><component :is="Root" /></template>
