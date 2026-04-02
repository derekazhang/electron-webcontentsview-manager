import type { CSSProperties } from "vue";

export const shellStyle: CSSProperties = {
  height: "100vh",
  margin: 0,
  padding: "16px",
  boxSizing: "border-box",
  fontFamily:
    "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial",
  display: "flex",
  flexDirection: "column",
  gap: "12px",
};

export const stageStyle: CSSProperties = {
  position: "relative",
  flex: 1,
  borderRadius: "12px",
  border: "1px solid #ddd",
  background: "#fafafa",
  overflow: "visible",
  minHeight: 0,
};

export const nodeStyle = {
  borderRadius: 12,
  backgroundColor: "#f5f5f5",
  visible: true,
} as const;

export const dividerStyle: CSSProperties = {
  background: "rgba(15, 23, 42, 0.18)",
};

export const navButtonBaseStyle: CSSProperties = {
  textDecoration: "none",
  height: "34px",
  lineHeight: "34px",
  padding: "0 12px",
  borderRadius: "8px",
  border: "1px solid #ddd",
  display: "inline-block",
};
