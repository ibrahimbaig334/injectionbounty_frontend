"use client";

import { AlertTriangle, Radio } from "lucide-react";
import { useIntegrations } from "@/lib/hooks";
import { useNetwork } from "@/lib/network";
import { Badge } from "@/components/ui";
import { LIVE_NETWORK_NOTICE } from "@/constants/app.constants";

export function NetworkBanner() {
  const { network, isMainnet } = useNetwork();
  const integrations = useIntegrations(network);
  const hederaReady = integrations.data?.hedera.mode === "LIVE";
  const aiReady = integrations.data?.ai.configured ?? false;

  return (
    <div
      className={
        isMainnet
          ? "flex flex-wrap items-center gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-900/70 dark:bg-amber-950/40 dark:text-amber-200"
          : "flex flex-wrap items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm text-emerald-950 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200"
      }
    >
      {isMainnet ? (
        <AlertTriangle className="h-4 w-4 shrink-0" />
      ) : (
        <Radio className="h-4 w-4 shrink-0" />
      )}
      <span className="font-medium">
        {isMainnet
          ? "Hedera Mainnet — real HBAR"
          : "Hedera Testnet — live on-chain"}
      </span>
      <Badge tone={hederaReady ? "green" : "red"}>
        Escrow {hederaReady ? "live" : "unconfigured"}
      </Badge>
      <Badge tone={aiReady ? "green" : "red"}>
        AI {aiReady ? "live" : "unconfigured"}
      </Badge>
      {integrations.data?.hedera.escrowAccountId ? (
        <span className="font-mono text-xs opacity-80">
          Escrow {integrations.data.hedera.escrowAccountId}
        </span>
      ) : null}
      <span className="text-xs opacity-80">{LIVE_NETWORK_NOTICE}</span>
    </div>
  );
}
