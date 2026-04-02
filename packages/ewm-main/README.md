# @ewm/main

Main-process runtime for layout node lifecycle and `WebContentsView` pooling.

## Features

- Serialized CRUD operations (`createNode`, `updateNode`, `setNodeBounds`, `removeNode`)
- Internal `WebContentsViewPool` for controlled resource reuse and disposal
- Lifecycle event forwarding (`loaded`, `focused`, `error`, `destroyed`)
- Typed IPC registration via `registerWCVIpcHandlers()`
- Resize sync hook (`syncAllBounds`) for responsive layouts

## Usage

```ts
import { BrowserWindow } from "electron";
import { WCVManager, registerWCVIpcHandlers } from "@ewm/main";

const win = new BrowserWindow({ /* ... */ });
const manager = new WCVManager({ window: win });
const disposeIpc = registerWCVIpcHandlers({
  manager,
  targetWebContents: win.webContents,
});

win.on("closed", () => {
  disposeIpc();
  void manager.dispose();
});
```
