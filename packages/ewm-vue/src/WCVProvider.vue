<script setup lang="ts">
import { provide } from "vue";
import { createElectronWCVClient } from "@ewm/core";
import { wcvClientKey } from "./context";

const client = createElectronWCVClient();
provide(wcvClientKey, client);
</script>

<template>
  <slot />
</template>
