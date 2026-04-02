import { EventEmitter } from "node:events";
import type {
  WCVNodeBounds,
  WCVNodeConfig,
  WCVNodeEvent,
  WCVNodeState,
  WCVNodeStyle,
  WCVStyleValue,
  WCVSnapshot,
} from "@ewm/core";
import { WCVError } from "@ewm/core";
import type { BrowserWindow, WebContentsView } from "electron";
import { WebContentsViewPool } from "./view-pool";
import type { WCVManagerOptions } from "./types";

type InternalEvents = {
  stateChanged: [WCVSnapshot];
  nodeEvent: [WCVNodeEvent];
};

class TypedEmitter extends EventEmitter {
  emit<EventName extends keyof InternalEvents>(
    event: EventName,
    ...args: InternalEvents[EventName]
  ): boolean {
    return super.emit(event, ...args);
  }

  on<EventName extends keyof InternalEvents>(
    event: EventName,
    listener: (...args: InternalEvents[EventName]) => void,
  ): this {
    return super.on(event, listener);
  }
}

export class WCVManager extends TypedEmitter {
  private readonly window: BrowserWindow;
  private readonly pool: WebContentsViewPool;
  private readonly nodes = new Map<string, WCVNodeState>();
  private readonly injectedStyleKeys = new Map<string, string>();
  private readonly loadTokens = new Map<string, number>();
  private opQueue: Promise<unknown> = Promise.resolve();
  private disposed = false;
  private readonly handleWindowResize = () => {
    void this.syncAllBounds();
  };

  private static readonly ALLOWED_BODY_STYLE_PROPS = new Set([
    "background",
    "backgroundColor",
    "color",
    "opacity",
    "filter",
    "visibility",
  ]);

  private static readonly ALLOWED_OVERLAY_STYLE_PROPS = new Set([
    "border",
    "borderColor",
    "borderWidth",
    "borderStyle",
    "borderRadius",
    "boxShadow",
    "outline",
    "outlineColor",
    "outlineStyle",
    "outlineWidth",
  ]);

  private static readonly PIXEL_VALUE_STYLE_PROPS = new Set([
    "borderRadius",
    "borderWidth",
    "outlineWidth",
  ]);

  constructor(options: WCVManagerOptions) {
    super();
    this.window = options.window;
    this.pool = new WebContentsViewPool(options.poolOptions);
    this.window.on("resize", this.handleWindowResize);
  }

  createNode(node: WCVNodeConfig): Promise<WCVNodeState> {
    return this.serial(async () => {
      if (this.nodes.has(node.id)) {
        throw new WCVError({
          code: "ERR_NODE_EXISTS",
          message: `Node already exists: ${node.id}`,
        });
      }

      const now = Date.now();
      const state: WCVNodeState = {
        ...node,
        bounds: { x: 0, y: 0, width: 0, height: 0 },
        status: "created",
        createdAt: now,
        updatedAt: now,
      };

      const view = this.pool.acquire(node.id, node.preload, node.partition);
      this.bindViewLifecycle(node.id, view);
      this.attachToWindow(view);
      this.nodes.set(node.id, state);
      this.emitState();
      this.startNodeLoad(node.id, node.url);
      return this.mustGetState(node.id);
    });
  }

  updateNode(nodeId: string, patch: Partial<Omit<WCVNodeConfig, "id">>): Promise<WCVNodeState> {
    return this.serial(async () => {
      const existing = this.mustGetState(nodeId);
      const merged: WCVNodeState = {
        ...existing,
        ...patch,
        updatedAt: Date.now(),
      };
      this.nodes.set(nodeId, merged);
      if (patch.url && patch.url !== existing.url) {
        this.startNodeLoad(nodeId, patch.url);
      }
      if (!patch.url || patch.url === existing.url) {
        await this.applyNodeStyle(nodeId, merged.style);
      }
      this.emitState();
      return this.mustGetState(nodeId);
    });
  }

  setNodeBounds(nodeId: string, bounds: WCVNodeBounds): Promise<WCVNodeState> {
    const existing = this.mustGetState(nodeId);
    const view = this.pool.get(nodeId);
    if (!view) {
      return Promise.reject(
        new WCVError({
          code: "ERR_NODE_NOT_FOUND",
          message: `No view found for node ${nodeId}`,
        }),
      );
    }

    const next: WCVNodeState = {
      ...existing,
      bounds,
      updatedAt: Date.now(),
    };
    this.nodes.set(nodeId, next);
    view.setBounds(bounds);
    this.emitState();
    return Promise.resolve(next);
  }

  openNodeDevTools(
    nodeId: string,
    mode: "right" | "bottom" | "undocked" | "detach" = "detach",
  ): Promise<boolean> {
    return this.serial(async () => {
      const view = this.pool.get(nodeId);
      if (!view) {
        throw new WCVError({
          code: "ERR_NODE_NOT_FOUND",
          message: `No view found for node ${nodeId}`,
        });
      }
      view.webContents.openDevTools({ mode });
      return true;
    });
  }

  removeNode(nodeId: string): Promise<void> {
    return this.serial(async () => {
      const state = this.mustGetState(nodeId);
      const view = this.pool.get(nodeId);
      if (view) {
        this.detachFromWindow(view);
      }
      await this.removeInjectedStyle(nodeId);
      this.pool.destroy(nodeId);
      this.nodes.delete(nodeId);
      this.loadTokens.delete(nodeId);
      this.emitNodeEvent({
        type: "destroyed",
        nodeId,
        status: "destroyed",
      });
      this.emitState();
      void state;
    });
  }

  getSnapshot(): WCVSnapshot {
    return {
      version: 1,
      nodes: [...this.nodes.values()],
    };
  }

  destroyAll(): Promise<void> {
    return this.serial(async () => {
      for (const [nodeId, view] of this.nodeViews()) {
        this.detachFromWindow(view);
        await this.removeInjectedStyle(nodeId);
        this.emitNodeEvent({
          type: "destroyed",
          nodeId,
          status: "destroyed",
        });
      }
      this.pool.destroyAll();
      this.nodes.clear();
      this.loadTokens.clear();
      this.emitState();
    });
  }

  syncAllBounds(): Promise<void> {
    return this.serial(async () => {
      for (const [nodeId, state] of this.nodes.entries()) {
        const view = this.pool.get(nodeId);
        if (!view) {
          continue;
        }
        view.setBounds(state.bounds);
      }
    });
  }

  dispose(): Promise<void> {
    if (this.disposed) {
      return Promise.resolve();
    }
    this.disposed = true;
    this.window.off("resize", this.handleWindowResize);
    return this.destroyAll();
  }

  private nodeViews(): Iterable<[string, WebContentsView]> {
    const result: [string, WebContentsView][] = [];
    for (const nodeId of this.nodes.keys()) {
      const view = this.pool.get(nodeId);
      if (view) {
        result.push([nodeId, view]);
      }
    }
    return result;
  }

  private serial<T>(operation: () => Promise<T>): Promise<T> {
    const run = this.opQueue.then(operation);
    this.opQueue = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  }

  private mustGetState(nodeId: string): WCVNodeState {
    const state = this.nodes.get(nodeId);
    if (!state) {
      throw new WCVError({
        code: "ERR_NODE_NOT_FOUND",
        message: `Node not found: ${nodeId}`,
      });
    }
    return state;
  }

  private startNodeLoad(nodeId: string, url: string): void {
    const view = this.pool.get(nodeId);
    if (!view) {
      throw new WCVError({
        code: "ERR_NODE_NOT_FOUND",
        message: `No view for node ${nodeId}`,
      });
    }

    const token = (this.loadTokens.get(nodeId) ?? 0) + 1;
    this.loadTokens.set(nodeId, token);
    this.setStatus(nodeId, "loading");

    void view.webContents.loadURL(url).then(
      () => {
        void this.serial(async () => {
          if (!this.nodes.has(nodeId) || this.loadTokens.get(nodeId) !== token) {
            return;
          }
          this.setStatus(nodeId, "ready");
          this.emitNodeEvent({
            type: "loaded",
            nodeId,
            status: "ready",
          });
          const latest = this.mustGetState(nodeId);
          await this.applyNodeStyle(nodeId, latest.style);
        });
      },
      (error) => {
        void this.serial(async () => {
          if (!this.nodes.has(nodeId) || this.loadTokens.get(nodeId) !== token) {
            return;
          }
          const message = error instanceof Error ? error.message : "Unknown loadURL error";
          this.setStatus(nodeId, "error", message);
          this.emitNodeEvent({
            type: "error",
            nodeId,
            status: "error",
            error: message,
          });
        });
      },
    );
  }

  private setStatus(nodeId: string, status: WCVNodeState["status"], error?: string): void {
    const state = this.mustGetState(nodeId);
    this.nodes.set(nodeId, {
      ...state,
      status,
      error,
      updatedAt: Date.now(),
    });
    this.emitState();
  }

  private bindViewLifecycle(nodeId: string, view: WebContentsView): void {
    view.webContents.on("destroyed", () => {
      if (!this.nodes.has(nodeId)) {
        return;
      }
      this.emitNodeEvent({
        type: "destroyed",
        nodeId,
        status: "destroyed",
      });
    });

    view.webContents.on("focus", () => {
      this.emitNodeEvent({
        type: "focused",
        nodeId,
        status: this.mustGetState(nodeId).status,
      });
    });

    view.webContents.on("render-process-gone", (_event, details) => {
      const message = `Renderer process gone: ${details.reason}`;
      this.setStatus(nodeId, "error", message);
      this.emitNodeEvent({
        type: "error",
        nodeId,
        status: "error",
        error: message,
      });
    });

    view.webContents.on("did-finish-load", () => {
      if (!this.nodes.has(nodeId)) {
        return;
      }
      const state = this.mustGetState(nodeId);
      void this.serial(() => this.applyNodeStyle(nodeId, state.style));
    });
  }

  private attachToWindow(view: WebContentsView): void {
    this.window.contentView.addChildView(view);
  }

  private detachFromWindow(view: WebContentsView): void {
    this.window.contentView.removeChildView(view);
  }

  private emitState(): void {
    this.emit("stateChanged", this.getSnapshot());
  }

  private emitNodeEvent(event: WCVNodeEvent): void {
    this.emit("nodeEvent", event);
  }

  private async applyNodeStyle(nodeId: string, style: WCVNodeStyle | undefined): Promise<void> {
    const view = this.pool.get(nodeId);
    if (!view || view.webContents.isDestroyed()) {
      return;
    }

    await this.removeInjectedStyle(nodeId);

    if (!style) {
      return;
    }

    const css = this.buildInjectedCss(style);
    if (!css) {
      return;
    }

    const key = await view.webContents.insertCSS(css);
    this.injectedStyleKeys.set(nodeId, key);
  }

  private async removeInjectedStyle(nodeId: string): Promise<void> {
    const key = this.injectedStyleKeys.get(nodeId);
    if (!key) {
      return;
    }
    this.injectedStyleKeys.delete(nodeId);

    const view = this.pool.get(nodeId);
    if (!view || view.webContents.isDestroyed()) {
      return;
    }

    try {
      await view.webContents.removeInsertedCSS(key);
    } catch {
      // Ignore style removal failures when target page is already navigating/destroyed.
    }
  }

  private buildInjectedCss(style: WCVNodeStyle): string {
    const declarations: string[] = [];
    const overlayDeclarations: string[] = [];
    const visibility = this.toCssValue("visibility", style.visible);
    if (visibility) {
      declarations.push(`visibility: ${visibility} !important;`);
    }

    for (const [key, value] of Object.entries(style)) {
      if (key === "visible") {
        continue;
      }

      const cssValue = this.toCssValue(key, value);
      if (!cssValue) {
        continue;
      }

      const cssProperty = this.toKebabCase(key);

      if (WCVManager.ALLOWED_BODY_STYLE_PROPS.has(key)) {
        declarations.push(`${cssProperty}: ${cssValue} !important;`);
      }
      if (WCVManager.ALLOWED_OVERLAY_STYLE_PROPS.has(key)) {
        overlayDeclarations.push(`${cssProperty}: ${cssValue} !important;`);
      }
    }

    if (declarations.length === 0 && overlayDeclarations.length === 0) {
      return "";
    }

    return `
      html, body {
        margin: 0 !important;
        width: 100% !important;
        height: 100% !important;
        box-sizing: border-box !important;
        ${declarations.join("\n")}
      }
      body::before {
        content: "" !important;
        position: fixed !important;
        inset: 0 !important;
        pointer-events: none !important;
        box-sizing: border-box !important;
        ${overlayDeclarations.join("\n")}
      }
      *, *::before, *::after {
        box-sizing: border-box;
      }
    `;
  }

  private toCssValue(key: string, value: WCVStyleValue): string | undefined {
    if (value === undefined) {
      return undefined;
    }

    if (typeof value === "boolean") {
      if (key === "visible") {
        return value ? "visible" : "hidden";
      }
      return undefined;
    }

    if (typeof value === "number") {
      if (WCVManager.PIXEL_VALUE_STYLE_PROPS.has(key)) {
        return `${value}px`;
      }
      return `${value}`;
    }

    const trimmed = value.trim();
    if (!trimmed) {
      return undefined;
    }
    if (/[{};]/.test(trimmed)) {
      return undefined;
    }
    const lowered = trimmed.toLowerCase();
    if (lowered.includes("javascript:") || lowered.includes("@import")) {
      return undefined;
    }
    return trimmed;
  }

  private toKebabCase(value: string): string {
    return value.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
  }
}
