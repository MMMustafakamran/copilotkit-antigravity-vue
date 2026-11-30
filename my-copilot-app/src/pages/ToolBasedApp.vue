<script setup lang="ts">
import { CopilotKitProvider } from "@copilotkit/vue/v2";
import AgentExperience from "../components/tool-based/AgentExperience.vue";
</script>

<template>
  <!-- HARNESS: doc runtime-url="/api/copilotkit" 404s on Vite (FINDINGS.md); genui group runtime on 8536 instead. -->
  <CopilotKitProvider runtime-url="http://localhost:8536/api/copilotkit">
    <AgentExperience />
  </CopilotKitProvider>
</template>
