import type { BrowserWindow } from "electron";
import type { WCVNodeConfig } from "@ewm/core";

export interface ViewPoolOptions {
  maxSize?: number;
  destroyOnRelease?: boolean;
}

export interface WCVManagerOptions {
  window: BrowserWindow;
  poolOptions?: ViewPoolOptions;
}

export type CreateNodeOptions = WCVNodeConfig;
