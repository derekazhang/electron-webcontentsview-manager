"use client";

import {
  createContext,
  useContext,
  useMemo,
  type ReactElement,
} from "react";
import { createElectronWCVClient, type WCVBridgeApi } from "@ewm/core";
import type { WCVProviderProps } from "./types";

const clientContext = createContext<WCVBridgeApi | null>(null);

export function WCVClientProvider({
  children,
}: WCVProviderProps): ReactElement {
  const client = useMemo(() => createElectronWCVClient(), []);
  return <clientContext.Provider value={client}>{children}</clientContext.Provider>;
}

export function WCVProvider(props: WCVProviderProps): ReactElement {
  return <WCVClientProvider {...props} />;
}

export function useWCVClient(): WCVBridgeApi {
  const client = useContext(clientContext);
  if (!client) {
    throw new Error("WCVClientProvider is required");
  }
  return client;
}
