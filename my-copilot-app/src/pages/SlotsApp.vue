<script setup lang="ts">
// HARNESS: the doc shows SupportChat.vue only, never the provider/app around it; quickstart-style root added.
// ?welcome selects the doc's welcome-screen SupportChat.vue, default is the doc's message-view SupportChat.vue.
import { CopilotKitProvider } from "@copilotkit/vue/v2";
import "@copilotkit/vue/styles.css";
import SupportChat from "../components/chat/SupportChat.vue";
import SupportChatWelcome from "../components/chat/SupportChatWelcome.vue";
const welcome = new URLSearchParams(location.search).has("welcome");
</script>

<template>
  <!-- HARNESS: chat runtime on 8535 ("default" agent -> quickstart backend) -->
  <CopilotKitProvider runtime-url="http://localhost:8535/api/copilotkit">
    <SupportChatWelcome v-if="welcome" />
    <SupportChat v-else />
  </CopilotKitProvider>
</template>
