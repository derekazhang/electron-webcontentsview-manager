import { WCV_API_VERSION } from "./channels";
import { WCVError } from "./errors";
import type {
  WCVCreateNodeRequest,
  WCVDestroyAllRequest,
  WCVGetSnapshotRequest,
  WCVOpenNodeDevToolsRequest,
  WCVRemoveNodeRequest,
  WCVSetNodeBoundsRequest,
  WCVUpdateNodeRequest,
} from "./protocol";

function ensureVersion(version: number): void {
  if (version !== WCV_API_VERSION) {
    throw new WCVError({
      code: "ERR_INVALID_REQUEST",
      message: `Unsupported WCV API version: ${version}`,
      details: { expected: WCV_API_VERSION, actual: version },
    });
  }
}

function ensureNonEmptyString(name: string, value: string): void {
  if (!value || !value.trim()) {
    throw new WCVError({
      code: "ERR_INVALID_REQUEST",
      message: `${name} must be a non-empty string`,
    });
  }
}

export function validateWCVCreateNodeRequest(payload: WCVCreateNodeRequest): void {
  ensureVersion(payload.version);
  ensureNonEmptyString("node.id", payload.node.id);
  ensureNonEmptyString("node.name", payload.node.name);
  ensureNonEmptyString("node.url", payload.node.url);
}

export function validateWCVUpdateNodeRequest(payload: WCVUpdateNodeRequest): void {
  ensureVersion(payload.version);
  ensureNonEmptyString("nodeId", payload.nodeId);
}

export function validateWCVRemoveNodeRequest(payload: WCVRemoveNodeRequest): void {
  ensureVersion(payload.version);
  ensureNonEmptyString("nodeId", payload.nodeId);
}

export function validateWCVSetNodeBoundsRequest(
  payload: WCVSetNodeBoundsRequest,
): void {
  ensureVersion(payload.version);
  ensureNonEmptyString("nodeId", payload.nodeId);
  if (payload.bounds.width < 0 || payload.bounds.height < 0) {
    throw new WCVError({
      code: "ERR_INVALID_REQUEST",
      message: "bounds width and height must be >= 0",
      details: payload.bounds,
    });
  }
}

export function validateWCVDestroyAllRequest(payload: WCVDestroyAllRequest): void {
  ensureVersion(payload.version);
}

export function validateWCVGetSnapshotRequest(payload: WCVGetSnapshotRequest): void {
  ensureVersion(payload.version);
}

export function validateWCVOpenNodeDevToolsRequest(
  payload: WCVOpenNodeDevToolsRequest,
): void {
  ensureVersion(payload.version);
  ensureNonEmptyString("nodeId", payload.nodeId);
}
