<script setup lang="ts">
import { WCVNode } from "@ewm/vue";
import SplitPane from "../components/SplitPane.vue";
import { nodeStyle, stageStyle } from "../lib/ui";
</script>

<template>
  <div :style="stageStyle">
    <SplitPane
      direction="vertical"
      :initial-ratio="0.44"
      :min-ratio="0.25"
      :max-ratio="0.75"
    >
      <template #first>
        <WCVNode
          id="pin-top"
          name="PinTop"
          url="https://example.com"
          :node-style="nodeStyle"
        />
      </template>
      <template #second>
        <SplitPane
          direction="horizontal"
          :initial-ratio="0.5"
          :min-ratio="0.2"
          :max-ratio="0.8"
        >
          <template #first>
            <WCVNode
              id="pin-bottom-left"
              name="PinBottomLeft"
              url="https://github.com/trending"
              :node-style="nodeStyle"
            />
          </template>
          <template #second>
            <WCVNode
              id="pin-bottom-right"
              name="PinBottomRight"
              url="https://stackoverflow.com"
              :node-style="nodeStyle"
            />
          </template>
        </SplitPane>
      </template>
    </SplitPane>
  </div>
</template>
