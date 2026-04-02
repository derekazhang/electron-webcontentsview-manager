<script setup lang="ts">
import { onBeforeUnmount, ref } from "vue";
import { dividerStyle } from "../lib/ui";

type Direction = "horizontal" | "vertical";

interface Props {
  direction?: Direction;
  initialRatio?: number;
  minRatio?: number;
  maxRatio?: number;
  handleSize?: number;
}

const props = withDefaults(defineProps<Props>(), {
  direction: "horizontal",
  initialRatio: 0.5,
  minRatio: 0.2,
  maxRatio: 0.8,
  handleSize: 8,
});

const containerRef = ref<HTMLElement | null>(null);
const ratio = ref(Math.max(props.minRatio, Math.min(props.initialRatio, props.maxRatio)));

let cleanupDrag: (() => void) | null = null;

const clamp = (value: number): number => Math.max(props.minRatio, Math.min(value, props.maxRatio));

const updateRatioByPointer = (clientX: number, clientY: number): void => {
  const container = containerRef.value;
  if (!container) {
    return;
  }
  const rect = container.getBoundingClientRect();
  if (props.direction === "horizontal") {
    ratio.value = clamp((clientX - rect.left) / rect.width);
    return;
  }
  ratio.value = clamp((clientY - rect.top) / rect.height);
};

const startDrag = (event: MouseEvent): void => {
  event.preventDefault();
  const onMove = (moveEvent: MouseEvent): void => {
    updateRatioByPointer(moveEvent.clientX, moveEvent.clientY);
  };
  const onUp = (): void => {
    window.removeEventListener("mousemove", onMove);
    window.removeEventListener("mouseup", onUp);
    cleanupDrag = null;
  };

  window.addEventListener("mousemove", onMove);
  window.addEventListener("mouseup", onUp);
  cleanupDrag = onUp;
};

onBeforeUnmount(() => {
  cleanupDrag?.();
});
</script>

<template>
  <div
    ref="containerRef"
    :style="{
      width: '100%',
      height: '100%',
      minWidth: 0,
      minHeight: 0,
      display: 'flex',
      flexDirection: props.direction === 'horizontal' ? 'row' : 'column',
    }"
  >
    <div
      :style="{
        flex: `0 0 calc(${ratio * 100}% - ${props.handleSize / 2}px)`,
        minWidth: 0,
        minHeight: 0,
      }"
    >
      <slot name="first" />
    </div>
    <div
      :style="
        props.direction === 'horizontal'
          ? {
            ...dividerStyle,
            width: `${props.handleSize}px`,
            cursor: 'col-resize',
            flex: `0 0 ${props.handleSize}px`,
          }
          : {
            ...dividerStyle,
            height: `${props.handleSize}px`,
            cursor: 'row-resize',
            flex: `0 0 ${props.handleSize}px`,
          }
      "
      @mousedown="startDrag"
    />
    <div :style="{ flex: 1, minWidth: 0, minHeight: 0 }">
      <slot name="second" />
    </div>
  </div>
</template>
