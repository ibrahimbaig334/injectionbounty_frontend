"use client";

import { NETWORKS } from "@/constants/app.constants";
import { useNetwork } from "@/lib/network";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui";

export function NetworkSwitcher() {
  const { network, setNetwork, isMainnet } = useNetwork();

  return (
    <div className="flex items-center gap-2">
      <div className="flex rounded-full border border-zinc-300 p-0.5 dark:border-zinc-700">
        {NETWORKS.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setNetwork(value)}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-semibold transition-colors",
              network === value
                ? "bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-900"
                : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100",
            )}
          >
            {value}
          </button>
        ))}
      </div>
      <Badge
        tone={isMainnet ? "amber" : "green"}
        className="hidden sm:inline-flex"
      >
        {isMainnet ? "Real HBAR" : "Live Testnet"}
      </Badge>
    </div>
  );
}
