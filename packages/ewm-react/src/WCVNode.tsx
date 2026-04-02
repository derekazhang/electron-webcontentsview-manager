import { useEffect, useRef, useState, type CSSProperties, type ReactElement } from "react";
import { createPortal } from "react-dom";
import { type WCVNodeBounds, type WCVNodeStyle } from "@ewm/core";
import { useWCVClient } from "./client-context";
import type { WCVNodeDebugConfig, WCVNodeProps } from "./types";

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

export function WCVNode({
  id,
  name,
  url,
  partition,
  preload,
  nodeStyle,
  containerStyle,
  className,
  debug = false,
  onStateChange,
  onBoundsChange,
}: WCVNodeProps): ReactElement {
  const client = useWCVClient();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<number | null>(null);
  const [debugAnchorRect, setDebugAnchorRect] = useState<DOMRect | null>(null);
  const onStateChangeRef = useRef(onStateChange);
  const onBoundsChangeRef = useRef(onBoundsChange);
  const latestCreateConfigRef = useRef({
    name,
    url,
    partition,
    preload,
    nodeStyle,
  });

  useEffect(() => {
    onStateChangeRef.current = onStateChange;
  }, [onStateChange]);

  useEffect(() => {
    onBoundsChangeRef.current = onBoundsChange;
  }, [onBoundsChange]);

  useEffect(() => {
    latestCreateConfigRef.current = {
      name,
      url,
      partition,
      preload,
      nodeStyle,
    };
  }, [name, url, partition, preload, nodeStyle]);

  useEffect(() => {
    let active = true;
    const config = latestCreateConfigRef.current;
    void client
      .createWCV({
        id,
        name: config.name,
        url: config.url,
        partition: config.partition,
        preload: config.preload,
        style: config.nodeStyle as unknown as WCVNodeStyle,
      })
      .then((response) => {
        if (active && response.ok) {
          onStateChangeRef.current?.(response.data);
        }
      });

    return () => {
      active = false;
      void client.removeWCV(id);
    };
  }, [client, id]);

  const debugConfig = normalizeDebugConfig(debug);

  const handleOpenDebug = (): void => {
    void client.openWCVDevTools(id, debugConfig.devtoolsMode).then((response) => {
      if (!response.ok) {
        // Keep this non-throwing to avoid breaking host apps.
        console.warn(
          `[WCVNode:${id}] failed to open devtools`,
          response.error.code,
          response.error.message,
        );
      }
    });
  };

  useEffect(() => {
    void client.updateWCV(id, {
      name,
      url,
      partition,
      preload,
      style: nodeStyle as unknown as WCVNodeStyle,
    });
  }, [client, id, name, partition, preload, url, nodeStyle]);

  useEffect(() => {
    return client.onNodeEvent((event) => {
      if (event.nodeId !== id || !onStateChangeRef.current) {
        return;
      }
      void client.getWCVSnapshot().then((snapshotResponse) => {
        if (!snapshotResponse.ok) return;
        const node = snapshotResponse.data.nodes.find((candidate) => candidate.id === id);
        if (node) {
          onStateChangeRef.current?.(node);
        }
      });
    });
  }, [client, id]);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) {
      return;
    }

    const pushBounds = (bounds: WCVNodeBounds): void => {
      onBoundsChangeRef.current?.(bounds);
      void client.setWCVBounds(id, bounds);
    };
    const syncDebugAnchor = (): void => {
      if (!debugConfig.enabled) {
        return;
      }
      setDebugAnchorRect(element.getBoundingClientRect());
    };

    const observer = new ResizeObserver(() => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }
      frameRef.current = requestAnimationFrame(() => {
        const bounds = toBounds(element.getBoundingClientRect());
        pushBounds(bounds);
        syncDebugAnchor();
      });
    });

    observer.observe(element);
    pushBounds(toBounds(element.getBoundingClientRect()));
    syncDebugAnchor();

    return () => {
      observer.disconnect();
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, [client, debugConfig.enabled, id]);

  useEffect(() => {
    if (!debugConfig.enabled) {
      return;
    }
    const update = (): void => {
      if (!containerRef.current) {
        return;
      }
      setDebugAnchorRect(containerRef.current.getBoundingClientRect());
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [debugConfig.enabled]);

  const debugButtonStyle: CSSProperties = debugAnchorRect
    ? {
        position: "fixed",
        top: toFixedOffset(debugAnchorRect.top, debugConfig.position.top),
        right: toFixedOffset(window.innerWidth - debugAnchorRect.right, debugConfig.position.right),
        bottom: toFixedOffset(
          window.innerHeight - debugAnchorRect.bottom,
          debugConfig.position.bottom,
        ),
        left: toFixedOffset(debugAnchorRect.left, debugConfig.position.left),
        zIndex: 99999,
        height: 24,
        padding: "0 10px",
        borderRadius: 6,
        border: "1px solid #cbd5e1",
        background: "#0f172a",
        color: "#fff",
        fontSize: 12,
        cursor: "pointer",
        pointerEvents: "auto",
        ...debugConfig.buttonStyle,
      }
    : {};

  return (
    <>
      <div
        ref={containerRef}
        data-layout-node={id}
        className={className}
        style={{
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          ...containerStyle,
        }}
      />
      {debugConfig.enabled && debugAnchorRect && typeof document !== "undefined"
        ? createPortal(
            <button type="button" onClick={handleOpenDebug} style={debugButtonStyle}>
              {debugConfig.title}
            </button>,
            document.body,
          )
        : null}
    </>
  );
}
