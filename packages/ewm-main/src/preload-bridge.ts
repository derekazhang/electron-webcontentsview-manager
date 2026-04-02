import {
  ELECTRON_WCV_BRIDGE_KEY,
  WCV_API_VERSION,
  wcvChannels,
  type WCVBridgeApi,
  type WCVNodeConfig,
  type WCVNodeBounds,
} from "@ewm/core";
import type { IpcRenderer, IpcRendererEvent } from "electron";

type IpcRendererLike = Pick<IpcRenderer, "invoke" | "on" | "off">;

export { ELECTRON_WCV_BRIDGE_KEY };

export function createWCVPreloadBridge(ipcRenderer: IpcRendererLike): WCVBridgeApi {
  return {
    createWCV: (node: WCVNodeConfig) =>
      ipcRenderer.invoke(wcvChannels.invoke.createNode, {
        version: WCV_API_VERSION,
        node,
      }),
    updateWCV: (nodeId, patch) =>
      ipcRenderer.invoke(wcvChannels.invoke.updateNode, {
        version: WCV_API_VERSION,
        nodeId,
        patch,
      }),
    removeWCV: (nodeId) =>
      ipcRenderer.invoke(wcvChannels.invoke.removeNode, {
        version: WCV_API_VERSION,
        nodeId,
      }),
    setWCVBounds: (nodeId: string, bounds: WCVNodeBounds) =>
      ipcRenderer.invoke(wcvChannels.invoke.setNodeBounds, {
        version: WCV_API_VERSION,
        nodeId,
        bounds,
      }),
    getWCVSnapshot: () =>
      ipcRenderer.invoke(wcvChannels.invoke.getSnapshot, {
        version: WCV_API_VERSION,
      }),
    destroyAllWCV: () =>
      ipcRenderer.invoke(wcvChannels.invoke.destroyAll, {
        version: WCV_API_VERSION,
      }),
    openWCVDevTools: (nodeId, mode) =>
      ipcRenderer.invoke(wcvChannels.invoke.openNodeDevTools, {
        version: WCV_API_VERSION,
        nodeId,
        mode,
      }),
    onStateChanged: (handler) => {
      const listener = (_event: IpcRendererEvent, payload: Parameters<typeof handler>[0]) => {
        handler(payload);
      };
      ipcRenderer.on(wcvChannels.event.stateChanged, listener);
      return () => ipcRenderer.off(wcvChannels.event.stateChanged, listener);
    },
    onNodeEvent: (handler) => {
      const listener = (_event: IpcRendererEvent, payload: Parameters<typeof handler>[0]) => {
        handler(payload);
      };
      ipcRenderer.on(wcvChannels.event.nodeEvent, listener);
      return () => ipcRenderer.off(wcvChannels.event.nodeEvent, listener);
    },
  };
}
