<script setup lang="ts">
import { CopilotChat, CopilotKitProvider } from "@copilotkit/vue/v2";
import HeadlessApprovalPanel from "../components/interact/headless/HeadlessApprovalPanel.vue";
</script>

<template>
  <!-- HARNESS: doc runtime-url="/api/copilotkit" (404 on Vite). The page shows no backend, so the agent is the quickstart Antigravity agent (chat runtime 8535, "default" -> backend/main.py copy on 8531). -->
  <CopilotKitProvider runtime-url="http://localhost:8535/api/copilotkit">
    <HeadlessApprovalPanel />
    <CopilotChat />
  </CopilotKitProvider>
</template>
