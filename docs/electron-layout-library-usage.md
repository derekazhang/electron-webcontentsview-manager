# Electron WebContentsView Manager Usage Guide

## Overview

This library helps you build IDE-like multi-pane desktop interfaces in Electron with a consistent API across:

- Main process runtime (`@ewm/main`)
- React renderer adapter (`@ewm/react`)
- Vue 3 renderer adapter (`@ewm/vue`)
- Shared protocol/types (`@ewm/core`)

## Installation

Install workspace dependencies:

```bash
pnpm install --no-frozen-lockfile
```

If you use the packages outside this monorepo, install the corresponding package(s):

```bash
pnpm add @ewm/core @ewm/main
pnpm add @ewm/react
# or
pnpm add @ewm/vue
```

## Quick Start

### 1) Main Process

```ts
import { BrowserWindow, app } from "electron";
import { WCVManager, registerWCVIpcHandlers } from "@ewm/main";

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: ".../preload.cjs",
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  const manager = new WCVManager({ window: win });
  const disposeIpc = registerWCVIpcHandlers({
    manager,
    targetWebContents: win.webContents,
  });

  win.on("closed", () => {
    disposeIpc();
    void manager.dispose();
  });
}

app.whenReady().then(createWindow);
```

### 2) Preload Bridge

Expose a safe bridge to renderer using `contextBridge` and forward invoke/event APIs.

### 3) React Example

```tsx
import { WCVProvider, WCVNode } from "@ewm/react";

export function App() {
  return (
    <WCVProvider>
      <WCVNode
        id="editor"
        name="Editor"
        url="https://example.com"
        containerStyle={{ width: "100%", height: "100%" }}
        nodeStyle={{
          borderRadius: 12,
          borderWidth: 1,
          borderColor: "#cbd5e1",
          backgroundColor: "#f8fafc",
        }}
      />
    </WCVProvider>
  );
}
```

### 4) Vue 3 Example

```ts
import { WCVProvider, WCVNode } from "@ewm/vue";
```

Register components and pass props in template/render function similar to React API (`id`, `name`, `url`, `containerStyle`, `nodeStyle`, `debug`).

## Core Features

### Layout CRUD

- Create / update / remove layout nodes
- Set per-node bounds and sync them to native `WebContentsView`
- Query snapshots for renderer state synchronization

### WebContentsView Lifecycle

- pooled view acquisition/release
- load-state tracking (`loading`, `ready`, `error`, `destroyed`)
- cleanup on remove, destroy-all, and app/window teardown

### Typed IPC Contract

- versioned requests (`WCV_API_VERSION`)
- unified response envelope (`ok/data` or `ok=false/error`)
- runtime validators for request safety

### Style Injection

- pass `nodeStyle` from renderer
- main process filters style properties by whitelist
- injects CSS into the target page of each `WebContentsView`

### Debug Tooling

- `WCVNode.debug` supports boolean or object config
- per-node debug button opens matching `WebContentsView` DevTools
- button is rendered by portal/teleport to avoid clipping by parent layouts

## Debug Config API

`debug` accepts:

- `boolean`: simple on/off
- object:
  - `enabled`
  - `title`
  - `position` (`top/right/bottom/left`)
  - `buttonStyle`
  - `devtoolsMode` (`right`, `bottom`, `undocked`, `detach`)

## FAQ

### Why is my node content not visible?

- Verify preload bridge is loaded successfully.
- Confirm renderer can call `wcv:create-node` and gets `ok: true`.
- Check that bounds are non-zero via `wcv:get-snapshot`.

### Why can’t the page scroll inside WebContentsView?

Avoid forcing `overflow: hidden` on injected page styles unless absolutely needed.

### Why is the debug button hidden?

The adapters use portal/teleport rendering for debug controls to avoid clipping by `overflow` or panel containers. If custom CSS still hides it, inspect `z-index` and global overlays.

### Can I pass arbitrary CSS in `nodeStyle`?

You can pass CSS-style keys, but the main process only applies a safe whitelist. Non-whitelisted properties are ignored by design.

## Best Practices

- Keep renderer untrusted (`nodeIntegration: false`, `contextIsolation: true`)
- Use typed IPC payloads and validate all requests
- Ensure `dispose()` is called on window close
- Prefer declarative layout updates and avoid direct imperative bounds mutations from random components

## Troubleshooting Checklist

- `pnpm check-types`
- `pnpm lint`
- `pnpm --filter ewm-electron-host dev:with-demo`
- check Electron console + renderer console for preload and IPC errors
