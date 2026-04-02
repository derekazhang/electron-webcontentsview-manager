export const WCV_API_VERSION = 1;

export const wcvChannels = {
  invoke: {
    createNode: "wcv:create-node",
    updateNode: "wcv:update-node",
    removeNode: "wcv:remove-node",
    setNodeBounds: "wcv:set-node-bounds",
    getSnapshot: "wcv:get-snapshot",
    destroyAll: "wcv:destroy-all",
    openNodeDevTools: "wcv:open-node-devtools",
  },
  event: {
    stateChanged: "wcv:state-changed",
    nodeEvent: "wcv:node-event",
  },
} as const;

export type WCVInvokeChannel =
  (typeof wcvChannels.invoke)[keyof typeof wcvChannels.invoke];
export type WCVEventChannel =
  (typeof wcvChannels.event)[keyof typeof wcvChannels.event];
