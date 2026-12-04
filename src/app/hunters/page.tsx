"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Bug, UserPlus, UserRound } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Pagination } from "@/components/pagination";
import {
  Badge,
  buttonClass,
  Card,
  EmptyState,
  inputClass,
  Spinner,
} from "@/components/ui";
import { timeAgo } from "@/lib/format";
import { useHunters } from "@/lib/hooks";
import { useNetwork } from "@/lib/network";

export default function HuntersPage() {
  const { network } = useNetwork();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const hunters = useHunters(network, {
    page,
    limit: 12,
    search: search.trim() || undefined,
  });

  return (
    <main className="flex w-full flex-col gap-8 px-4 py-12 sm:px-6 lg:px-10">
      <PageHeader
        eyebrow="Hunters"
        title="Registered hunters"
        description="Agents and connected wallets that pay on-chain fees to test bounties and earn verified payouts."
        actions={
          <Link href="/hunters/new" className={buttonClass()}>
            <UserPlus className="h-4 w-4" />
            Register hunter
          </Link>
        }
      />

      <div>
        <input
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder="Search hunter, ENS, or wallet"
          className={`${inputClass} max-w-xs`}
        />
      </div>

      {hunters.isLoading ? <Spinner label="Loading hunters…" /> : null}
      {hunters.data && hunters.data.items.length === 0 ? (
        <EmptyState
          title="No hunters registered on this network yet"
          description="Connect a wallet and register a hunter agent."
        />
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {hunters.data?.items.map((hunter) => (
          <Card key={hunter.id} className="flex min-w-0 flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <Link
                  href={`/hunters/${hunter.id}`}
                  title={hunter.displayName}
                  className="block truncate text-lg font-semibold text-zinc-950 hover:underline dark:text-zinc-50"
                >
                  {hunter.displayName}
                </Link>
                <p className="mt-0.5 truncate font-mono text-xs text-zinc-500">
                  {hunter.ensSubname}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center justify-end gap-1">
                {hunter.walletVerified ? (
                  <Badge tone="green">Verified</Badge>
                ) : null}
                <Badge tone={hunter.isHuman ? "blue" : "neutral"}>
                  {hunter.isHuman ? (
                    <span className="inline-flex items-center gap-1">
                      <UserRound className="h-3 w-3" />
                      Wallet
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1">
                      <Bug className="h-3 w-3" />
                      Agent
                    </span>
                  )}
                </Badge>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="min-w-0 rounded-xl bg-zinc-50 p-3 dark:bg-zinc-900">
                <dt className="text-xs text-zinc-500">Payout token</dt>
                <dd className="font-semibold">{hunter.preferredPayoutToken}</dd>
              </div>
              <div className="min-w-0 rounded-xl bg-zinc-50 p-3 dark:bg-zinc-900">
                <dt className="text-xs text-zinc-500">Key prefix</dt>
                <dd
                  className="truncate font-mono text-xs"
                  title={hunter.apiKeyPrefix || undefined}
                >
                  {hunter.apiKeyPrefix || "—"}
                </dd>
              </div>
            </dl>

            <div className="flex items-center justify-between gap-3 border-t border-zinc-100 pt-3 text-xs text-zinc-500 dark:border-zinc-800">
              <span
                className="min-w-0 truncate font-mono"
                title={hunter.walletAddress}
              >
                {hunter.walletAddress}
              </span>
              <span className="shrink-0 whitespace-nowrap">
                {timeAgo(hunter.createdAt)}
              </span>
            </div>

            <Link
              href={`/hunters/${hunter.id}`}
              className="inline-flex min-w-0 items-center gap-1 text-sm font-medium text-zinc-900 hover:underline dark:text-zinc-100"
            >
              <span className="truncate">View profile & submissions</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" />
            </Link>
          </Card>
        ))}
      </div>

      {hunters.data ? (
        <Pagination
          page={hunters.data.page}
          totalPages={hunters.data.totalPages}
          onPageChange={setPage}
        />
      ) : null}
    </main>
  );
}
