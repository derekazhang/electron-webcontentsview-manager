import { createApp } from "vue";
import { createRouter, createWebHashHistory } from "vue-router";
import App from "./App.vue";
import LeftRightPage from "./pages/LeftRightPage.vue";
import PinShapePage from "./pages/PinShapePage.vue";
import TabLayoutPage from "./pages/TabLayoutPage.vue";
import TopBottomPage from "./pages/TopBottomPage.vue";

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: "/", redirect: "/left-right" },
    { path: "/left-right", component: LeftRightPage },
    { path: "/top-bottom", component: TopBottomPage },
    { path: "/pin-shape", component: PinShapePage },
    { path: "/tabs", component: TabLayoutPage },
  ],
});

const rootNode = document.getElementById("root");
if (!rootNode) {
  throw new Error("Missing #root element");
}

const app = createApp(App);
app.use(router);
app.mount(rootNode);
