"use client";

import { useState } from "react";
import Link from "next/link";
import { Lock, Radio } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Pagination } from "@/components/pagination";
import { SimulationNotice } from "@/components/simulation-notice";
import { Badge, Card, EmptyState, Spinner } from "@/components/ui";
import { useLedger, usePublicLog } from "@/lib/hooks";
import { formatAmount, formatDate, shortId } from "@/lib/format";
import { useNetwork } from "@/lib/network";
import { cn } from "@/lib/cn";

const logTypes = [
  { value: "", label: "All events" },
  { value: "SELLER_REGISTERED", label: "Seller registered" },
  { value: "BOUNTY_CREATED", label: "Bounty created" },
  { value: "SUBMISSION_RECEIVED", label: "Submission" },
  { value: "VERDICT_ISSUED", label: "Verdict" },
  { value: "PAYOUT_SETTLED", label: "Payout" },
  { value: "PATCH_PASSED", label: "Patch passed" },
  { value: "PATCH_FAILED", label: "Patch failed" },
  { value: "DEMO_COMPLETED", label: "Demo completed" },
];

function referenceLink(entry: { referenceType: string; referenceId: string }) {
  if (!entry.referenceId) return null;
  if (entry.referenceType === "submission")
    return { href: `/submissions/${entry.referenceId}`, label: "submission" };
  if (entry.referenceType === "bounty")
    return { href: `/bounties/${entry.referenceId}`, label: "bounty" };
  if (entry.referenceType === "seller")
    return { href: `/sellers/${entry.referenceId}`, label: "seller" };
  return null;
}

export default function PublicLogPage() {
  const { network } = useNetwork();
  const [tab, setTab] = useState<"log" | "ledger">("log");
  const [type, setType] = useState("");
  const [page, setPage] = useState(1);

  const log = usePublicLog(network, {
    page,
    limit: 20,
    type: type || undefined,
  });
  const ledger = useLedger(network, { page, limit: 20 });

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-12">
      <PageHeader
        eyebrow="Transparency"
        title="Public log and settlement ledger"
        description="Every registration, attack, verdict, payout and patch is appended to the network log. Ledger entries are simulated."
      />

      <SimulationNotice />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex rounded-full border border-zinc-300 p-0.5 text-sm font-semibold dark:border-zinc-700">
          <button
            type="button"
            onClick={() => {
              setTab("log");
              setPage(1);
            }}
            className={cn(
              "flex items-center gap-1.5 rounded-full px-4 py-1.5",
              tab === "log"
                ? "bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-900"
                : "text-zinc-500",
            )}
          >
            <Radio className="h-4 w-4" />
            Public log
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("ledger");
              setPage(1);
            }}
            className={cn(
              "flex items-center gap-1.5 rounded-full px-4 py-1.5",
              tab === "ledger"
                ? "bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-900"
                : "text-zinc-500",
            )}
          >
            <Lock className="h-4 w-4" />
            Ledger
          </button>
        </div>

        {tab === "log" ? (
          <select
            value={type}
            onChange={(event) => {
              setType(event.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          >
            {logTypes.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        ) : null}
      </div>

      {tab === "log" ? (
        <>
          {log.isLoading ? <Spinner label="Loading log…" /> : null}
          {log.data?.items.length === 0 ? (
            <EmptyState title="No log entries for this filter" />
          ) : null}
          <div className="flex flex-col gap-3">
            {log.data?.items.map((entry) => {
              const link = referenceLink(entry);
              return (
                <Card key={entry.id} className="flex flex-col gap-2 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge tone="neutral">#{entry.sequence}</Badge>
                      <Badge tone="blue">{entry.type}</Badge>
                      <span className="text-xs text-zinc-500">
                        {entry.actorName}
                      </span>
                    </div>
                    <span className="text-xs text-zinc-500">
                      {formatDate(entry.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-zinc-700 dark:text-zinc-300">
                    {entry.summary}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500">
                    <span className="font-mono">
                      hash {shortId(entry.hash, 16)}
                    </span>
                    <span>Hedera {entry.hederaStatus.toLowerCase()}</span>
                    {link ? (
                      <Link
                        href={link.href}
                        className="font-medium hover:underline"
                      >
                        view {link.label}
                      </Link>
                    ) : null}
                  </div>
                </Card>
              );
            })}
          </div>
          {log.data ? (
            <Pagination
              page={log.data.page}
              totalPages={log.data.totalPages}
              onPageChange={setPage}
            />
          ) : null}
        </>
      ) : (
        <>
          {ledger.isLoading ? <Spinner label="Loading ledger…" /> : null}
          {ledger.data?.items.length === 0 ? (
            <EmptyState title="No ledger entries yet" />
          ) : null}
          <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500 dark:bg-zinc-900">
                <tr>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">From</th>
                  <th className="px-4 py-3">To</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">When</th>
                </tr>
              </thead>
              <tbody>
                {ledger.data?.items.map((entry) => (
                  <tr
                    key={entry.id}
                    className="border-t border-zinc-100 dark:border-zinc-800"
                  >
                    <td className="px-4 py-3">
                      <Badge tone="neutral">{entry.type}</Badge>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {entry.from}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{entry.to}</td>
                    <td className="px-4 py-3 font-medium">
                      {formatAmount(entry.amount, entry.currency)}
                    </td>
                    <td className="px-4 py-3 text-xs text-zinc-500">
                      {formatDate(entry.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {ledger.data ? (
            <Pagination
              page={ledger.data.page}
              totalPages={ledger.data.totalPages}
              onPageChange={setPage}
            />
          ) : null}
        </>
      )}
    </main>
  );
}
