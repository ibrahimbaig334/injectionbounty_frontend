"use client";

import { FlaskConical } from "lucide-react";
import { useNetwork } from "@/lib/network";
import { Badge } from "@/components/ui";

export function SimulationNotice() {
  const { network, isMainnet } = useNetwork();

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
      <FlaskConical className="h-4 w-4" />
      <span className="font-medium">
        {isMainnet ? "Mainnet context" : "Testnet context"} — simulated money
      </span>
      <Badge tone="amber">{network}</Badge>
      <span className="text-amber-800/80 dark:text-amber-200/80">
        Bonds, fees and payouts never move real funds. The sandbox only records
        tool calls.
      </span>
    </div>
  );
}
