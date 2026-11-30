<script setup lang="ts">
import { CopilotChat, CopilotKitProvider } from "@copilotkit/vue/v2";
import GovernedActionApproval from "../components/interact/governed/GovernedActionApproval.vue";
import GovernedActionTool from "../components/interact/governed/GovernedActionTool.vue";
</script>

<template>
  <!-- HARNESS: doc runtime-url="/api/copilotkit" (404 on Vite); page shows no backend, so the shared quickstart runtime 8530 (agent default -> 8531) -->
  <CopilotKitProvider runtime-url="http://localhost:8530/api/copilotkit">
    <GovernedActionApproval />
    <GovernedActionTool />
    <CopilotChat />
  </CopilotKitProvider>
</template>
