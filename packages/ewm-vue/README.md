# @ewm/vue

Vue 3 adapter for declarative Electron WebContentsView Manager nodes.

## Exports

- `WCVProvider`
- `WCVNode`

## Capabilities

- Declarative node definition (`id`, `name`, `url`, `partition`, `preload`)
- Container-based bounds mapping with `ResizeObserver`
- Runtime `updateNode` sync via prop watchers
- Main-process lifecycle event reflection back to Vue callbacks
- `nodeStyle` + `containerStyle` split for style and bounds mapping
- Debug controls (`debug: boolean | object`) and per-node DevTools open

## Example

```ts
import { WCVProvider, WCVNode } from "@ewm/vue";

// register in app or local component
export default {
  components: { WCVProvider, WCVNode },
};
```
