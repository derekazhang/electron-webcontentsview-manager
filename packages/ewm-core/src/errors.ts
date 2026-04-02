export type WCVErrorCode =
  | "ERR_INVALID_REQUEST"
  | "ERR_NODE_EXISTS"
  | "ERR_NODE_NOT_FOUND"
  | "ERR_VIEW_FAILURE"
  | "ERR_INTERNAL";

export interface WCVErrorPayload {
  code: WCVErrorCode;
  message: string;
  details?: unknown;
}

export class WCVError extends Error {
  readonly code: WCVErrorCode;
  readonly details?: unknown;

  constructor(payload: WCVErrorPayload) {
    super(payload.message);
    this.name = "WCVError";
    this.code = payload.code;
    this.details = payload.details;
  }

  toPayload(): WCVErrorPayload {
    return {
      code: this.code,
      message: this.message,
      details: this.details,
    };
  }
}

export function toWCVErrorPayload(error: unknown): WCVErrorPayload {
  if (error instanceof WCVError) {
    return error.toPayload();
  }

  if (error instanceof Error) {
    return {
      code: "ERR_INTERNAL",
      message: error.message,
    };
  }

  return {
    code: "ERR_INTERNAL",
    message: "Unknown WCV error",
    details: error,
  };
}
