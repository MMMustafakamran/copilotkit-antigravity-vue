<script setup lang="ts">
import { CopilotKitProvider } from "@copilotkit/vue/v2";
import MeetingTool from "../components/interact/interrupt/MeetingTool.vue";
</script>

<template>
  <!-- HARNESS: doc runtime-url="/api/copilotkit" (404 on Vite). The page's backend section has no code, so the agent is the quickstart Antigravity agent (chat runtime 8535, "default" -> backend/main.py copy on 8531). -->
  <CopilotKitProvider runtime-url="http://localhost:8535/api/copilotkit">
    <MeetingTool />
  </CopilotKitProvider>
</template>
