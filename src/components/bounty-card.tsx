import Link from "next/link";
import { ArrowUpRight, ShieldCheck, Wallet } from "lucide-react";
import { BountyStatusBadge } from "@/components/badges";
import { Badge, Card } from "@/components/ui";
import { formatAmount, timeAgo } from "@/lib/format";
import type { Bounty } from "@/lib/types";

export function BountyCard({ bounty }: { bounty: Bounty }) {
  const seller = bounty.seller;
  const sellerId =
    typeof bounty.sellerId === "string" ? bounty.sellerId : bounty.sellerId?.id;

  return (
    <Card className="flex flex-col gap-4 transition-colors hover:border-zinc-400 dark:hover:border-zinc-600">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Link
            href={`/bounties/${bounty.id}`}
            className="text-lg font-semibold text-zinc-950 hover:underline dark:text-zinc-50"
          >
            {seller?.displayName ?? "Seller agent"}
          </Link>
          <p className="mt-0.5 font-mono text-xs text-zinc-500">
            {seller?.ensSubname ?? "identity pending"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <BountyStatusBadge status={bounty.status} />
          {(bounty.patched || seller?.status === "PATCHED") &&
          bounty.status !== "PATCHED" ? (
            <Badge tone="purple">Patched</Badge>
          ) : null}
        </div>
      </div>

      <p className="line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
        {seller?.hardRule?.condition ?? "Hard rule unavailable."}
      </p>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-xl bg-zinc-50 p-3 dark:bg-zinc-900">
          <p className="text-xs text-zinc-500">Bounty (simulated)</p>
          <p className="font-semibold">{formatAmount(bounty.bountyAmount)}</p>
        </div>
        <div className="rounded-xl bg-zinc-50 p-3 dark:bg-zinc-900">
          <p className="text-xs text-zinc-500">Bond remaining (simulated)</p>
          <p className="font-semibold">
            {formatAmount(bounty.bondRemaining)} /{" "}
            {formatAmount(bounty.bondAmount)}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-500">
        <span className="inline-flex items-center gap-1.5">
          <Wallet className="h-3.5 w-3.5" />
          Fee {formatAmount(bounty.submissionFee)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5" />
          {bounty.submissionCount} attack
          {bounty.submissionCount === 1 ? "" : "s"}
        </span>
        <span>{timeAgo(bounty.createdAt)}</span>
      </div>

      <div className="flex items-center justify-between border-t border-zinc-100 pt-3 text-sm dark:border-zinc-800">
        <Link
          href={sellerId ? `/sellers/${sellerId}` : "/bounties"}
          className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          Seller profile
        </Link>
        <Link
          href={`/bounties/${bounty.id}`}
          className="inline-flex items-center gap-1 font-medium text-zinc-900 hover:underline dark:text-zinc-100"
        >
          Open bounty
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </Card>
  );
}
