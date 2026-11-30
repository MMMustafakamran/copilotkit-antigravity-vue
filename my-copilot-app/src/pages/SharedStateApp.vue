<script setup lang="ts">
import { CopilotChat, CopilotKitProvider } from "@copilotkit/vue/v2";
import SharedWorkspace from "../components/state/SharedWorkspace.vue"; // HARNESS: path (doc: ./components/SharedWorkspace.vue)
import SharedWorkspaceWrite from "../components/state/SharedWorkspaceWrite.vue"; // HARNESS: doc's 2nd SharedWorkspace.vue block, mounted so its button shows
</script>

<template>
  <!-- HARNESS: runtime-url -> shared-state group runtime on 8537 (doc: /api/copilotkit, no proxy shown) -->
  <CopilotKitProvider runtime-url="http://localhost:8537/api/copilotkit">
    <SharedWorkspace />
    <SharedWorkspaceWrite />
    <CopilotChat agent-id="workspace" />
  </CopilotKitProvider>
</template>
