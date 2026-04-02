import type { InjectionKey } from "vue";
import type { WCVBridgeApi } from "@ewm/core";

export const wcvClientKey: InjectionKey<WCVBridgeApi> = Symbol("wcv-client");
