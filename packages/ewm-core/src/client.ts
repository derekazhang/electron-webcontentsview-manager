import type {
  WCVCreateNodeRequest,
  WCVDestroyAllRequest,
  WCVGetSnapshotRequest,
  WCVOpenNodeDevToolsRequest,
  WCVRemoveNodeRequest,
  WCVSetNodeBoundsRequest,
  WCVUpdateNodeRequest,
  WCVNodeEvent,
  WCVResponse,
  WCVStateChangedEvent,
} from "./protocol";
import type {
  WCVNodeConfig,
  WCVNodeBounds,
  WCVNodeState,
  WCVSnapshot,
} from "./layout";

export interface WCVBridgeApi {
  createWCV(node: WCVNodeConfig): Promise<WCVResponse<WCVNodeState>>;
  updateWCV(
    nodeId: string,
    patch: Partial<Omit<WCVNodeConfig, "id">>,
  ): Promise<WCVResponse<WCVNodeState>>;
  removeWCV(nodeId: string): Promise<WCVResponse<null>>;
  setWCVBounds(nodeId: string, bounds: WCVNodeBounds): Promise<WCVResponse<WCVNodeState>>;
  getWCVSnapshot(): Promise<WCVResponse<WCVSnapshot>>;
  destroyAllWCV(): Promise<WCVResponse<null>>;
  openWCVDevTools(
    nodeId: string,
    mode?: WCVOpenNodeDevToolsRequest["mode"],
  ): Promise<WCVResponse<boolean>>;
  onStateChanged(handler: (event: WCVStateChangedEvent) => void): () => void;
  onNodeEvent(handler: (event: WCVNodeEvent) => void): () => void;
}

export type WCVCreateRequestPayload = WCVCreateNodeRequest;
export type WCVUpdateRequestPayload = WCVUpdateNodeRequest;
export type WCVRemoveRequestPayload = WCVRemoveNodeRequest;
export type WCVSetBoundsRequestPayload = WCVSetNodeBoundsRequest;
export type WCVGetSnapshotRequestPayload = WCVGetSnapshotRequest;
export type WCVDestroyAllRequestPayload = WCVDestroyAllRequest;
export const ELECTRON_WCV_BRIDGE_KEY = "electronWCV" as const;

declare global {
  interface Window {
    electronWCV?: WCVBridgeApi;
  }
}

export function createElectronWCVClient(): WCVBridgeApi {
  const scope = globalThis as typeof globalThis & Record<string, unknown>;
  const bridge = scope[ELECTRON_WCV_BRIDGE_KEY] as WCVBridgeApi | undefined;

  if (!bridge) {
    throw new Error("electronWCV bridge is not available in this renderer");
  }
  return bridge;
}
