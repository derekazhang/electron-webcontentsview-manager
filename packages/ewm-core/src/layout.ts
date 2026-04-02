export type WCVStyleValue = string | number | boolean | undefined;

export type WCVNodeStatus = "created" | "loading" | "ready" | "error" | "destroyed";

export type WCVNodeStyle = Record<string, WCVStyleValue>;

export interface WCVNodeBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WCVNodeConfig {
  id: string;
  name: string;
  url: string;
  partition?: string;
  preload?: string;
  style?: WCVNodeStyle;
}

export interface WCVNodeState extends WCVNodeConfig {
  bounds: WCVNodeBounds;
  status: WCVNodeStatus;
  error?: string;
  createdAt: number;
  updatedAt: number;
}

export interface WCVSnapshot {
  version: number;
  nodes: WCVNodeState[];
}
