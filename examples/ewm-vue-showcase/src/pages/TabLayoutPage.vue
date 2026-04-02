<script setup lang="ts">
import { computed, ref } from "vue";
import { WCVNode } from "@ewm/vue";
import SplitPane from "../components/SplitPane.vue";
import { nodeStyle, stageStyle } from "../lib/ui";

const tabConfigs = [
  {
    key: "work",
    label: "工作",
    leftUrl: "https://github.com",
    rightUrl: "https://linear.app",
  },
  {
    key: "study",
    label: "学习",
    leftUrl: "https://developer.mozilla.org",
    rightUrl: "https://www.typescriptlang.org/docs",
  },
  {
    key: "news",
    label: "资讯",
    leftUrl: "https://news.ycombinator.com",
    rightUrl: "https://www.reddit.com/r/programming/",
  },
] as const;

type TabKey = (typeof tabConfigs)[number]["key"];
const activeTab = ref<TabKey>("work");
const activeConfig = computed(
  () => tabConfigs.find((tab) => tab.key === activeTab.value) ?? tabConfigs[0],
);
</script>

<template>
  <div :style="{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, gap: '8px' }">
    <div :style="{ display: 'flex', gap: '8px' }">
      <button
        v-for="tab in tabConfigs"
        :key="tab.key"
        type="button"
        :style="{
          height: '34px',
          borderRadius: '8px',
          border: '1px solid #ddd',
          background: activeTab === tab.key ? '#111827' : '#fff',
          color: activeTab === tab.key ? '#fff' : '#111827',
          padding: '0 12px',
          cursor: 'pointer',
        }"
        @click="activeTab = tab.key"
      >
        {{ tab.label }}
      </button>
    </div>

    <div :style="stageStyle">
      <SplitPane
        direction="horizontal"
        :initial-ratio="0.5"
        :min-ratio="0.2"
        :max-ratio="0.8"
      >
        <template #first>
          <WCVNode
            :id="`tab-left-${activeConfig.key}`"
            :name="`TabLeft${activeConfig.key}`"
            :url="activeConfig.leftUrl"
            :node-style="nodeStyle"
          />
        </template>
        <template #second>
          <WCVNode
            :id="`tab-right-${activeConfig.key}`"
            :name="`TabRight${activeConfig.key}`"
            :url="activeConfig.rightUrl"
            :node-style="nodeStyle"
          />
        </template>
      </SplitPane>
    </div>
  </div>
</template>
