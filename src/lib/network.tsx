"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { DEFAULT_NETWORK, type Network } from "@/constants/app.constants";

interface NetworkContextValue {
  network: Network;
}

const NetworkContext = createContext<NetworkContextValue | null>(null);

/**
 * The active network is fixed in code, not user-selectable.
 * Change `DEFAULT_NETWORK` (or pass `initialNetwork` here) to switch networks.
 */
export function NetworkProvider({
  children,
  initialNetwork = DEFAULT_NETWORK,
}: {
  children: ReactNode;
  initialNetwork?: Network;
}) {
  const value = useMemo(() => ({ network: initialNetwork }), [initialNetwork]);

  return (
    <NetworkContext.Provider value={value}>{children}</NetworkContext.Provider>
  );
}

export function useNetwork(): NetworkContextValue {
  const context = useContext(NetworkContext);
  if (!context) {
    throw new Error("useNetwork must be used inside NetworkProvider.");
  }
  return context;
}
