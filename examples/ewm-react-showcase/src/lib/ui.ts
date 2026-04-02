import type { CSSProperties } from "react";

export const shellStyle: CSSProperties = {
  height: "100vh",
  margin: 0,
  padding: 16,
  boxSizing: "border-box",
  fontFamily:
    "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial",
  display: "flex",
  flexDirection: "column",
  gap: 12,
};

export const stageStyle: CSSProperties = {
  position: "relative",
  flex: 1,
  borderRadius: 12,
  border: "1px solid #ddd",
  background: "#fafafa",
  overflow: "visible",
};

export const nodeStyle = {
  borderRadius: 12,
  backgroundColor: "#f5f5f5",
  visible: true,
} as const;
