"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  DEFAULT_NETWORK,
  NETWORK_COOKIE,
  NETWORKS,
  type Network,
} from "@/constants/app.constants";

const COOKIE_NAME = NETWORK_COOKIE;
const listeners = new Set<() => void>();

function isNetwork(value: string | null | undefined): value is Network {
  return (
    value !== null &&
    value !== undefined &&
    (NETWORKS as readonly string[]).includes(value)
  );
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function notify(): void {
  for (const listener of listeners) listener();
}

function readCookie(): Network | null {
  const match = document.cookie.match(
    new RegExp(`(?:^|; )${COOKIE_NAME.replaceAll(".", "\\.")}=([^;]*)`),
  );
  const value = match?.[1];
  return isNetwork(value) ? value : null;
}

interface NetworkContextValue {
  network: Network;
  setNetwork: (network: Network) => void;
  toggleNetwork: () => void;
  isMainnet: boolean;
}

const NetworkContext = createContext<NetworkContextValue | null>(null);

export function NetworkProvider({
  children,
  initialNetwork = DEFAULT_NETWORK,
}: {
  children: ReactNode;
  initialNetwork?: Network;
}) {
  const network = useSyncExternalStore(
    subscribe,
    () => readCookie() ?? initialNetwork,
    () => initialNetwork,
  );

  const setNetwork = useCallback((next: Network) => {
    document.cookie = `${COOKIE_NAME}=${next}; path=/; max-age=31536000; samesite=lax`;
    notify();
  }, []);

  const toggleNetwork = useCallback(() => {
    setNetwork(network === "TESTNET" ? "MAINNET" : "TESTNET");
  }, [network, setNetwork]);

  const value = useMemo(
    () => ({
      network,
      setNetwork,
      toggleNetwork,
      isMainnet: network === "MAINNET",
    }),
    [network, setNetwork, toggleNetwork],
  );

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
