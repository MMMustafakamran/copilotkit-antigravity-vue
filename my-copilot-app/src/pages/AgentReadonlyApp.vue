<script setup lang="ts">
import { CopilotChat, CopilotKitProvider } from "@copilotkit/vue/v2";
import WorkspaceContext from "../components/state/WorkspaceContext.vue"; // HARNESS: path
</script>

<template>
  <!-- HARNESS: runtime-url -> shared-state group runtime on 8537 -->
  <CopilotKitProvider runtime-url="http://localhost:8537/api/copilotkit">
    <WorkspaceContext />
    <CopilotChat />
  </CopilotKitProvider>
</template>
