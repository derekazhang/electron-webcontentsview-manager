<script setup lang="ts">
import { WCVNode } from "@ewm/vue";
import SplitPane from "../components/SplitPane.vue";
import { nodeStyle, stageStyle } from "../lib/ui";
</script>

<template>
  <div :style="stageStyle">
    <SplitPane
      direction="horizontal"
      :initial-ratio="0.45"
      :min-ratio="0.2"
      :max-ratio="0.8"
    >
      <template #first>
        <WCVNode
          id="left-right-left"
          name="LeftNews"
          url="https://news.ycombinator.com"
          :node-style="nodeStyle"
          :debug="true"
        />
      </template>
      <template #second>
        <WCVNode
          id="left-right-right"
          name="RightGithub"
          url="https://github.com"
          :node-style="nodeStyle"
        />
      </template>
    </SplitPane>
  </div>
</template>
