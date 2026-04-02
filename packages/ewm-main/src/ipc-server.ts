import { ipcMain, type IpcMainInvokeEvent, type WebContents } from "electron";
import {
  wcvChannels,
  toWCVErrorPayload,
  validateWCVDestroyAllRequest,
  validateWCVCreateNodeRequest,
  validateWCVGetSnapshotRequest,
  validateWCVOpenNodeDevToolsRequest,
  validateWCVRemoveNodeRequest,
  validateWCVSetNodeBoundsRequest,
  validateWCVUpdateNodeRequest,
  type WCVCreateNodeRequest,
  type WCVDestroyAllRequest,
  type WCVGetSnapshotRequest,
  type WCVNodeEvent,
  type WCVOpenNodeDevToolsRequest,
  type WCVRemoveNodeRequest,
  type WCVResponse,
  type WCVSetNodeBoundsRequest,
  type WCVSnapshot,
  type WCVStateChangedEvent,
  type WCVUpdateNodeRequest,
} from "@ewm/core";
import { WCVManager } from "./wcv-manager";

export interface RegisterWCVIpcOptions {
  manager: WCVManager;
  targetWebContents: WebContents;
}

function ok<T>(data: T): WCVResponse<T> {
  return { ok: true, data };
}

function err(error: unknown): WCVResponse<never> {
  return { ok: false, error: toWCVErrorPayload(error) };
}

async function guardedInvoke<T>(
  work: () => Promise<T>,
): Promise<WCVResponse<T>> {
  try {
    return ok(await work());
  } catch (error) {
    return err(error);
  }
}

export function registerWCVIpcHandlers(
  options: RegisterWCVIpcOptions,
): () => void {
  const { manager, targetWebContents } = options;
  const channels = wcvChannels.invoke;

  const createNodeHandler = (
    _event: IpcMainInvokeEvent,
    payload: WCVCreateNodeRequest,
  ) =>
    guardedInvoke(async () => {
      validateWCVCreateNodeRequest(payload);
      return manager.createNode(payload.node);
    });

  const updateNodeHandler = (
    _event: IpcMainInvokeEvent,
    payload: WCVUpdateNodeRequest,
  ) =>
    guardedInvoke(async () => {
      validateWCVUpdateNodeRequest(payload);
      return manager.updateNode(payload.nodeId, payload.patch);
    });

  const removeNodeHandler = (_event: IpcMainInvokeEvent, payload: WCVRemoveNodeRequest) =>
    guardedInvoke(async () => {
      validateWCVRemoveNodeRequest(payload);
      await manager.removeNode(payload.nodeId);
      return null;
    });

  const setNodeBoundsHandler = (
    _event: IpcMainInvokeEvent,
    payload: WCVSetNodeBoundsRequest,
  ) =>
    guardedInvoke(async () => {
      validateWCVSetNodeBoundsRequest(payload);
      return manager.setNodeBounds(payload.nodeId, payload.bounds);
    });

  const getSnapshotHandler = (
    _event: IpcMainInvokeEvent,
    payload: WCVGetSnapshotRequest,
  ) =>
    guardedInvoke<WCVSnapshot>(async () => {
      validateWCVGetSnapshotRequest(payload);
      return manager.getSnapshot();
    });

  const destroyAllHandler = (
    _event: IpcMainInvokeEvent,
    payload: WCVDestroyAllRequest,
  ) =>
    guardedInvoke(async () => {
      validateWCVDestroyAllRequest(payload);
      await manager.destroyAll();
      return null;
    });

  const openNodeDevToolsHandler = (
    _event: IpcMainInvokeEvent,
    payload: WCVOpenNodeDevToolsRequest,
  ) =>
    guardedInvoke(async () => {
      validateWCVOpenNodeDevToolsRequest(payload);
      return manager.openNodeDevTools(payload.nodeId, payload.mode);
    });

  ipcMain.handle(channels.createNode, createNodeHandler);
  ipcMain.handle(channels.updateNode, updateNodeHandler);
  ipcMain.handle(channels.removeNode, removeNodeHandler);
  ipcMain.handle(channels.setNodeBounds, setNodeBoundsHandler);
  ipcMain.handle(channels.getSnapshot, getSnapshotHandler);
  ipcMain.handle(channels.destroyAll, destroyAllHandler);
  ipcMain.handle(channels.openNodeDevTools, openNodeDevToolsHandler);

  const onStateChanged = (snapshot: WCVSnapshot): void => {
    const payload: WCVStateChangedEvent = { snapshot };
    targetWebContents.send(wcvChannels.event.stateChanged, payload);
  };

  const onNodeEvent = (event: WCVNodeEvent): void => {
    targetWebContents.send(wcvChannels.event.nodeEvent, event);
  };

  manager.on("stateChanged", onStateChanged);
  manager.on("nodeEvent", onNodeEvent);

  return () => {
    ipcMain.removeHandler(channels.createNode);
    ipcMain.removeHandler(channels.updateNode);
    ipcMain.removeHandler(channels.removeNode);
    ipcMain.removeHandler(channels.setNodeBounds);
    ipcMain.removeHandler(channels.getSnapshot);
    ipcMain.removeHandler(channels.destroyAll);
    ipcMain.removeHandler(channels.openNodeDevTools);
    manager.off("stateChanged", onStateChanged);
    manager.off("nodeEvent", onNodeEvent);
  };
}
