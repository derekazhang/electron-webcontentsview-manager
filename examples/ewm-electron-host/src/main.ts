import { BrowserWindow, app } from "electron";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { WCVManager, registerWCVIpcHandlers } from "@ewm/main";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function createWindow() {
  const win = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  const manager = new WCVManager({ window: win });
  const unregisterIpc = registerWCVIpcHandlers({
    manager,
    targetWebContents: win.webContents,
  });

  win.on("closed", () => {
    unregisterIpc();
    void manager.dispose();
  });

  const devUrl = process.env.DEMO_DEV_SERVER_URL;
  if (devUrl) {
    void win.loadURL(devUrl);
    win.webContents.openDevTools({ mode: "detach" });
    return;
  }

  const distName = process.env.DEMO_DIST_NAME ?? "ewm-react-showcase";
  void win.loadFile(path.join(__dirname, `../../${distName}/dist/index.html`));
}

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

