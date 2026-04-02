<script setup lang="ts">
import { WCVNode } from "@ewm/vue";
import SplitPane from "../components/SplitPane.vue";
import { nodeStyle, stageStyle } from "../lib/ui";
</script>

<template>
  <div :style="stageStyle">
    <SplitPane
      direction="vertical"
      :initial-ratio="0.55"
      :min-ratio="0.2"
      :max-ratio="0.8"
    >
      <template #first>
        <WCVNode
          id="top-bottom-top"
          name="TopMdn"
          url="https://developer.mozilla.org"
          :node-style="nodeStyle"
        />
      </template>
      <template #second>
        <WCVNode
          id="top-bottom-bottom"
          name="BottomWiki"
          url="https://www.wikipedia.org"
          :node-style="nodeStyle"
        />
      </template>
    </SplitPane>
  </div>
</template>
