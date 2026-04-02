<script setup lang="ts">
import { WCVProvider } from "@ewm/vue";
import { RouterLink, RouterView, useRoute } from "vue-router";
import { navButtonBaseStyle, shellStyle } from "./lib/ui";

const route = useRoute();

const navItems = [
  { to: "/left-right", label: "左右布局" },
  { to: "/top-bottom", label: "上下布局" },
  { to: "/pin-shape", label: "品字布局" },
  { to: "/tabs", label: "Tab布局" },
] as const;

const navButtonStyle = (to: string) => ({
  ...navButtonBaseStyle,
  background: route.path === to ? "#111827" : "#fff",
  color: route.path === to ? "#fff" : "#111827",
});
</script>

<template>
  <WCVProvider>
    <main :style="shellStyle">
      <header>
        <h2 style="margin: 0 0 8px">
          Electron WebContentsView Manager Demo Gallery (Vue)
        </h2>
        <p style="margin: 0 0 12px; color: #666">
          顶部导航切换不同页面；每个页面都支持拖拽分隔条调整区域尺寸。
        </p>
        <nav style="display: flex; gap: 8px">
          <RouterLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            :style="navButtonStyle(item.to)"
          >
            {{ item.label }}
          </RouterLink>
        </nav>
      </header>

      <RouterView />
    </main>
  </WCVProvider>
</template>
