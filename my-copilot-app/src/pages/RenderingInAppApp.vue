<script setup lang="ts">
import { CopilotChat, CopilotKitProvider } from "@copilotkit/vue/v2";
import Canvas from "../components/state/Canvas.vue"; // HARNESS: path (doc: ./components/Canvas.vue)
</script>

<template>
  <!-- HARNESS: runtime-url -> shared-state group runtime on 8537 -->
  <CopilotKitProvider runtime-url="http://localhost:8537/api/copilotkit">
    <div class="app-shell">
      <Canvas />
      <CopilotChat />
    </div>
  </CopilotKitProvider>
</template>
