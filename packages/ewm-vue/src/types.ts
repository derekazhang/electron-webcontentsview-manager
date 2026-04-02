import type { CSSProperties } from "vue";
import type { WCVNodeBounds, WCVNodeState } from "@ewm/core";

export interface WCVNodeDebugConfig {
  enabled?: boolean;
  title?: string;
  position?: {
    top?: number | string;
    right?: number | string;
    bottom?: number | string;
    left?: number | string;
  };
  buttonStyle?: CSSProperties;
  devtoolsMode?: "right" | "bottom" | "undocked" | "detach";
}

export interface WCVNodeProps {
  id: string;
  name: string;
  url: string;
  preload?: string;
  partition?: string;
  nodeStyle?: CSSProperties;
  containerStyle?: CSSProperties;
  debug?: boolean | WCVNodeDebugConfig;
  onStateChange?: (state: WCVNodeState) => void;
  onBoundsChange?: (bounds: WCVNodeBounds) => void;
}
