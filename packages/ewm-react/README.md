# @ewm/react

React adapter with declarative layout nodes mapped to main-process `WebContentsView` instances.

## Components

- `WCVProvider`: React context provider for WCV bridge client
- `WCVNode`: node declaration with style/url/name/partition/preload props

## Highlights

- Internal `<div>` container for precise bounds mapping
- `ResizeObserver + requestAnimationFrame` for responsive bounds sync
- Bi-directional IPC state sync (render -> main commands, main -> render events)
- Debug controls per node (`debug: boolean | object`) with DevTools integration

## Example

```tsx
import { WCVProvider, WCVNode } from "@ewm/react";

export function App() {
  return (
    <WCVProvider>
      <WCVNode
        id="preview"
        name="Preview"
        url="https://example.com"
        nodeStyle={{ borderRadius: 8, backgroundColor: "#fff" }}
        containerStyle={{ width: "100%", height: "100%" }}
        debug={{
          enabled: true,
          title: "Inspect",
          position: { top: -36, right: 8 },
          devtoolsMode: "detach",
        }}
      />
    </WCVProvider>
  );
}
```
