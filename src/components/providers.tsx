"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { Toaster } from "sonner";
import { type Network } from "@/constants/app.constants";
import { NetworkProvider } from "@/lib/network";
import { WalletProvider } from "@/lib/wallet";

export function Providers({
  children,
  initialNetwork,
}: {
  children: ReactNode;
  initialNetwork?: Network;
}) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5_000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={client}>
      <NetworkProvider initialNetwork={initialNetwork}>
        <WalletProvider>
          {children}
          <Toaster richColors position="top-right" />
        </WalletProvider>
      </NetworkProvider>
    </QueryClientProvider>
  );
}
