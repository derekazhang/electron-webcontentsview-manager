import type { CSSProperties, ReactNode } from "react";
import type {
  WCVNodeBounds,
  WCVNodeState,
} from "@ewm/core";

export interface WCVProviderProps {
  children: ReactNode;
}

export interface WCVNodeProps {
  id: string;
  name: string;
  url: string;
  partition?: string;
  preload?: string;
  nodeStyle?: CSSProperties;
  className?: string;
  containerStyle?: CSSProperties;
  debug?: boolean | WCVNodeDebugConfig;
  onStateChange?: (state: WCVNodeState) => void;
  onBoundsChange?: (bounds: WCVNodeBounds) => void;
}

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
