import test from "node:test";
import assert from "node:assert/strict";
import {
  WCV_API_VERSION,
  WCVError,
  validateWCVCreateNodeRequest,
  validateWCVSetNodeBoundsRequest,
} from "./index";

test("validateWCVCreateNodeRequest accepts valid payload", () => {
  assert.doesNotThrow(() =>
    validateWCVCreateNodeRequest({
      version: WCV_API_VERSION,
      node: {
        id: "node-1",
        name: "Node 1",
        url: "https://example.com",
      },
    }),
  );
});

test("validateWCVCreateNodeRequest rejects invalid version", () => {
  assert.throws(
    () =>
      validateWCVCreateNodeRequest({
        version: 999,
        node: {
          id: "node-1",
          name: "Node 1",
          url: "https://example.com",
        },
      }),
    (error) => error instanceof WCVError && error.code === "ERR_INVALID_REQUEST",
  );
});

test("validateWCVSetNodeBoundsRequest rejects negative sizes", () => {
  assert.throws(
    () =>
      validateWCVSetNodeBoundsRequest({
        version: WCV_API_VERSION,
        nodeId: "node-1",
        bounds: {
          x: 0,
          y: 0,
          width: -1,
          height: 100,
        },
      }),
    (error) => error instanceof WCVError && error.code === "ERR_INVALID_REQUEST",
  );
});
