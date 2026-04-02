<script setup lang="ts">
import {
  computed,
  inject,
  onMounted,
  onUnmounted,
  ref,
  useAttrs,
  watch,
  type CSSProperties,
} from "vue";
import {
  type WCVNodeBounds,
  type WCVNodeStyle,
  type WCVNodeState,
} from "@ewm/core";
import { wcvClientKey } from "./context";
import type { WCVNodeDebugConfig, WCVNodeProps } from "./types";

defineOptions({ inheritAttrs: false });

const props = defineProps<WCVNodeProps>();
const attrs = useAttrs();
const client = inject(wcvClientKey);

if (!client) {
  throw new Error("WCVProvider is required");
}

const elementRef = ref<HTMLElement | null>(null);
const debugAnchorRect = ref<DOMRect | null>(null);
let observer: ResizeObserver | null = null;
let frameId: number | null = null;
let cleanupNodeEvent: (() => void) | null = null;

function toBounds(rect: DOMRect): WCVNodeBounds {
  return {
    x: Math.round(rect.x),
    y: Math.round(rect.y),
    width: Math.round(rect.width),
    height: Math.round(rect.height),
  };
}

function toFixedOffset(base: number, offset: number | string | undefined): string | undefined {
  if (offset === undefined) {
    return undefined;
  }
  if (typeof offset === "number") {
    return `${base + offset}px`;
  }
  return `calc(${base}px + ${offset})`;
}

function normalizeDebugConfig(
  debug: WCVNodeProps["debug"],
): Required<
  Pick<WCVNodeDebugConfig, "enabled" | "title" | "position" | "buttonStyle" | "devtoolsMode">
> {
  if (typeof debug === "boolean") {
    return {
      enabled: debug,
      title: "Debug",
      position: { top: -32, right: 0 },
      buttonStyle: {},
      devtoolsMode: "detach",
    };
  }

  return {
    enabled: debug?.enabled ?? true,
    title: debug?.title ?? "Debug",
    position: {
      top: -32,
      right: 0,
      ...(debug?.position ?? {}),
    },
    buttonStyle: debug?.buttonStyle ?? {},
    devtoolsMode: debug?.devtoolsMode ?? "detach",
  };
}

const debugConfig = computed(() => normalizeDebugConfig(props.debug));

const attrsWithoutStyle = computed(() => {
  const raw = attrs as Record<string, unknown>;
  const rest = { ...raw };
  delete rest.style;
  return rest;
});

const mergedContainerStyle = computed((): CSSProperties => ({
  width: "100%",
  height: "100%",
  pointerEvents: "none",
  ...(props.containerStyle ?? {}),
  ...(((attrs as Record<string, unknown>).style as CSSProperties | undefined) ?? {}),
}));

const debugButtonStyle = computed<CSSProperties>(() => {
  const anchor = debugAnchorRect.value;
  const cfg = debugConfig.value;
  if (!anchor) {
    return {};
  }
  return {
    position: "fixed",
    top: toFixedOffset(anchor.top, cfg.position.top),
    right: toFixedOffset(window.innerWidth - anchor.right, cfg.position.right),
    bottom: toFixedOffset(window.innerHeight - anchor.bottom, cfg.position.bottom),
    left: toFixedOffset(anchor.left, cfg.position.left),
    zIndex: 99999,
    height: "24px",
    padding: "0 10px",
    borderRadius: "6px",
    border: "1px solid #cbd5e1",
    background: "#0f172a",
    color: "#fff",
    fontSize: "12px",
    cursor: "pointer",
    pointerEvents: "auto",
    ...(cfg.buttonStyle ?? {}),
  };
});

const openDebug = (): void => {
  void client.openWCVDevTools(props.id, debugConfig.value.devtoolsMode);
};

const pushBounds = (bounds: WCVNodeBounds): void => {
  props.onBoundsChange?.(bounds);
  void client.setWCVBounds(props.id, bounds);
};

const updateDebugAnchor = (): void => {
  const element = elementRef.value;
  if (!element || !debugConfig.value.enabled) {
    return;
  }
  debugAnchorRect.value = element.getBoundingClientRect();
};

onMounted(() => {
  void client
    .createWCV({
      id: props.id,
      name: props.name,
      url: props.url,
      preload: props.preload,
      partition: props.partition,
      style: props.nodeStyle as unknown as WCVNodeStyle,
    })
    .then((response) => {
      if (response.ok && props.onStateChange) {
        props.onStateChange(response.data as WCVNodeState);
      }
    });

  cleanupNodeEvent = client.onNodeEvent((event) => {
    if (event.nodeId !== props.id || !props.onStateChange) {
      return;
    }
    void client.getWCVSnapshot().then((snapshotResponse) => {
      if (!snapshotResponse.ok) return;
      const state = snapshotResponse.data.nodes.find((node) => node.id === props.id);
      if (state) {
        props.onStateChange?.(state);
      }
    });
  });

  const element = elementRef.value;
  if (!element) {
    return;
  }

  observer = new ResizeObserver(() => {
    if (frameId !== null) {
      cancelAnimationFrame(frameId);
    }
    frameId = requestAnimationFrame(() => {
      pushBounds(toBounds(element.getBoundingClientRect()));
      updateDebugAnchor();
    });
  });
  observer.observe(element);
  pushBounds(toBounds(element.getBoundingClientRect()));
  updateDebugAnchor();

  window.addEventListener("resize", updateDebugAnchor);
  window.addEventListener("scroll", updateDebugAnchor, true);
});

onUnmounted(() => {
  cleanupNodeEvent?.();
  if (observer) {
    observer.disconnect();
  }
  if (frameId !== null) {
    cancelAnimationFrame(frameId);
  }
  void client.removeWCV(props.id);
  window.removeEventListener("resize", updateDebugAnchor);
  window.removeEventListener("scroll", updateDebugAnchor, true);
});

watch(
  () => [props.name, props.url, props.partition, props.preload, props.nodeStyle],
  () => {
    void client.updateWCV(props.id, {
      name: props.name,
      url: props.url,
      partition: props.partition,
      preload: props.preload,
      style: props.nodeStyle as unknown as WCVNodeStyle,
    });
  },
);

watch(
  () => [props.debug, props.containerStyle],
  () => {
    updateDebugAnchor();
  },
  { deep: true },
);
</script>

<template>
  <div
    ref="elementRef"
    v-bind="attrsWithoutStyle"
    :data-layout-node="props.id"
    :style="mergedContainerStyle"
  />
  <Teleport
    v-if="debugConfig.enabled && debugAnchorRect"
    to="body"
  >
    <button
      type="button"
      :style="debugButtonStyle"
      @click="openDebug"
    >
      {{ debugConfig.title }}
    </button>
  </Teleport>
</template>
