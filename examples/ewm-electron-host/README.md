# EWM Electron Host

This app demonstrates the Electron main/preload side integration of:

- `@ewm/core`
- `@ewm/main`

Electron now loads the renderer from dedicated showcase apps:

- `examples/ewm-react-showcase`
- `examples/ewm-vue-showcase`

## Run

```bash
pnpm --filter ewm-electron-host dev
```

Run with Vue showcase dev server:

```bash
pnpm --filter ewm-electron-host dev:with-vue-demo
```

## IPC contract

- `wcv:create-node`
- `wcv:update-node`
- `wcv:remove-node`
- `wcv:set-node-bounds`
- `wcv:get-snapshot`
- `wcv:destroy-all`

Events:

- `wcv:state-changed`
- `wcv:node-event`

## Cross-platform verification checklist

- [ ] macOS: node create/load/remove lifecycle works without leaked webContents
- [ ] Windows: bounds are mapped correctly while resizing main window
- [ ] Linux: focus and renderer crash events are propagated via `wcv:node-event`
- [ ] All platforms: app close destroys all active `WebContentsView` instances
