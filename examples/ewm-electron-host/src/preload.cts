import { contextBridge, ipcRenderer } from "electron";
import {
  ELECTRON_WCV_BRIDGE_KEY,
  createWCVPreloadBridge,
} from "@ewm/main/preload-bridge";

contextBridge.exposeInMainWorld(ELECTRON_WCV_BRIDGE_KEY, createWCVPreloadBridge(ipcRenderer));
