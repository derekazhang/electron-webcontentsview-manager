import { WebContentsView } from "electron";
import { WCVError } from "@ewm/core";
import type { ViewPoolOptions } from "./types";

interface PooledEntry {
  id: string;
  view: WebContentsView;
  inUse: boolean;
}

const DEFAULT_MAX_POOL_SIZE = 24;

export class WebContentsViewPool {
  private readonly entries = new Map<string, PooledEntry>();
  private readonly maxSize: number;
  private readonly destroyOnRelease: boolean;

  constructor(options: ViewPoolOptions = {}) {
    this.maxSize = options.maxSize ?? DEFAULT_MAX_POOL_SIZE;
    this.destroyOnRelease = options.destroyOnRelease ?? false;
  }

  acquire(id: string, preload?: string, partition?: string): WebContentsView {
    const existing = this.entries.get(id);
    if (existing) {
      existing.inUse = true;
      return existing.view;
    }

    if (this.entries.size >= this.maxSize) {
      throw new WCVError({
        code: "ERR_VIEW_FAILURE",
        message: "WebContentsView pool reached maximum capacity",
        details: { maxSize: this.maxSize },
      });
    }

    const view = new WebContentsView({
      webPreferences: {
        preload,
        partition,
        contextIsolation: true,
        nodeIntegration: false,
      },
    });

    this.entries.set(id, {
      id,
      view,
      inUse: true,
    });

    return view;
  }

  get(id: string): WebContentsView | undefined {
    return this.entries.get(id)?.view;
  }

  release(id: string): void {
    const entry = this.entries.get(id);
    if (!entry) {
      return;
    }
    entry.inUse = false;
    if (this.destroyOnRelease) {
      this.destroy(id);
    }
  }

  destroy(id: string): void {
    const entry = this.entries.get(id);
    if (!entry) {
      return;
    }
    this.safeDestroy(entry.view);
    this.entries.delete(id);
  }

  destroyAll(): void {
    for (const entry of this.entries.values()) {
      this.safeDestroy(entry.view);
    }
    this.entries.clear();
  }

  private safeDestroy(view: WebContentsView): void {
    const webContents = view.webContents;
    if (!webContents.isDestroyed()) {
      webContents.close({ waitForBeforeUnload: false });
    }
  }
}
