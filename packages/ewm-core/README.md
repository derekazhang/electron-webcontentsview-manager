# @ewm/core

Shared protocol, types, error model, and validation utilities for Electron WebContentsView Manager.

## Exports

- `wcvChannels`: typed IPC channel constants
- `WCV_API_VERSION`: protocol version gate
- `WCVNodeConfig`, `WCVNodeState`, `WCVSnapshot`
- `WCVError`, `toWCVErrorPayload`
- request validators (`validateWCVCreateNodeRequest`, etc.)
- `createElectronWCVClient()`: renderer-side bridge helper

## Example

```ts
import type { WCVNodeConfig } from "@ewm/core";

const node: WCVNodeConfig = {
  id: "editor",
  name: "Editor",
  url: "https://example.com",
};

await window.electronWCV?.createWCV(node);
```
