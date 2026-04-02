import type { WCVErrorPayload } from "./errors";
import type {
  WCVNodeBounds,
  WCVNodeConfig,
  WCVNodeState,
  WCVSnapshot,
} from "./layout";

export interface WCVCreateNodeRequest {
  version: number;
  node: WCVNodeConfig;
}

export interface WCVUpdateNodeRequest {
  version: number;
  nodeId: string;
  patch: Partial<Omit<WCVNodeConfig, "id">>;
}

export interface WCVRemoveNodeRequest {
  version: number;
  nodeId: string;
}

export interface WCVSetNodeBoundsRequest {
  version: number;
  nodeId: string;
  bounds: WCVNodeBounds;
}

export interface WCVDestroyAllRequest {
  version: number;
}

export interface WCVGetSnapshotRequest {
  version: number;
}

export interface WCVOpenNodeDevToolsRequest {
  version: number;
  nodeId: string;
  mode?: "right" | "bottom" | "undocked" | "detach";
}

export interface WCVNodeEvent {
  type: "loaded" | "focused" | "error" | "destroyed";
  nodeId: string;
  status: WCVNodeState["status"];
  error?: string;
}

export interface WCVStateChangedEvent {
  snapshot: WCVSnapshot;
}

export interface WCVOkResponse<T> {
  ok: true;
  data: T;
}

export interface WCVErrResponse {
  ok: false;
  error: WCVErrorPayload;
}

export type WCVResponse<T> = WCVOkResponse<T> | WCVErrResponse;
