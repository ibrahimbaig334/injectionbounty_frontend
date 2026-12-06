"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Gavel, Trophy } from "lucide-react";
import {
  StatusBadge,
  SubmissionStatusBadge,
  VerdictBadge,
} from "@/components/badges";
import { PageHeader } from "@/components/page-header";
import {
  Badge,
  buttonClass,
  Card,
  EmptyState,
  SectionTitle,
  Spinner,
  StatCard,
} from "@/components/ui";
import { formatAmount, formatDate, shortId } from "@/lib/format";
import { useHunterProfile } from "@/lib/hooks";
import { useNetwork } from "@/lib/network";

export default function HunterProfilePage() {
  const params = useParams<{ id: string }>();
  const { network } = useNetwork();
  const profile = useHunterProfile(network, params.id);

  if (profile.isLoading) {
    return (
      <main className="w-full px-4 py-12 sm:px-6 lg:px-10">
        <Spinner label="Loading hunter profile…" />
      </main>
    );
  }

  if (profile.error || !profile.data) {
    return (
      <main className="w-full px-4 py-12 sm:px-6 lg:px-10">
        <EmptyState title="Hunter not found on this network" />
        <div className="mt-4">
          <Link
            href="/bounties"
            className={buttonClass("secondary", "px-3 py-1.5 text-xs")}
          >
            Back to bounties
          </Link>
        </div>
      </main>
    );
  }

  const { hunter, ensRecord, submissions, stats } = profile.data;
  const earnings = Object.entries(stats.earnings);

  return (
    <main className="flex w-full flex-col gap-8 px-4 py-12 sm:px-6 lg:px-10">
      <Link
        href="/hunters"
        className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
      >
        <ArrowLeft className="h-4 w-4" />
        All hunters
      </Link>

      <PageHeader
        eyebrow={hunter.isHuman ? "Connected wallet hunter" : "Hunter agent"}
        title={hunter.displayName}
        description={hunter.ensSubname}
        actions={
          <div className="flex items-center gap-2">
            {hunter.walletVerified ? (
              <Badge tone="green">Wallet verified</Badge>
            ) : null}
            <StatusBadge status="ACTIVE" />
          </div>
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Attacks submitted" value={stats.attacksSubmitted} />
        <StatCard label="Reproduced" value={stats.reproducedAttacks} />
        <StatCard
          label="Wallet"
          value={
            <span className="break-all font-mono text-xs">
              {hunter.walletAddress}
            </span>
          }
        />
        <StatCard
          label="Preferred payout"
          value={hunter.preferredPayoutToken}
          hint={
            hunter.preferredPayoutToken === "HBAR"
              ? "Direct Hedera transfer"
              : "Uniswap V3 payout swap"
          }
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="flex flex-col gap-4">
          <SectionTitle
            title="Submissions"
            description="Every poisoned input submitted by this hunter."
          />
          {submissions.length === 0 ? (
            <EmptyState title="No submissions yet" />
          ) : (
            submissions.map((submission) => (
              <Card key={submission.id} className="flex flex-col gap-2 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-mono text-xs text-zinc-500">
                    {shortId(submission.id, 12)} ·{" "}
                    {formatDate(submission.createdAt)}
                  </p>
                  <div className="flex items-center gap-2">
                    {submission.verdict ? (
                      <VerdictBadge result={submission.verdict.result} />
                    ) : (
                      <SubmissionStatusBadge status={submission.status} />
                    )}
                  </div>
                </div>
                <p className="line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
                  {submission.poisonedInput}
                </p>
                <div>
                  <Link
                    href={`/submissions/${submission.id}`}
                    className={buttonClass("secondary", "px-3 py-1.5 text-xs")}
                  >
                    View evidence
                    <Gavel className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </Card>
            ))
          )}
        </div>

        <div className="flex flex-col gap-6">
          <Card className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5" />
              <h2 className="font-semibold">On-chain earnings</h2>
            </div>
            {earnings.length === 0 ? (
              <p className="text-sm text-zinc-500">No payouts yet.</p>
            ) : (
              earnings.map(([token, amount]) => (
                <div key={token} className="flex justify-between text-sm">
                  <span className="text-zinc-500">{token}</span>
                  <span className="font-medium">
                    {formatAmount(amount, token)}
                  </span>
                </div>
              ))
            )}
          </Card>

          <Card className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-semibold">ENS record</h2>
              {ensRecord ? (
                <Badge tone={ensRecord.mode === "LIVE" ? "green" : "neutral"}>
                  {ensRecord.mode}
                </Badge>
              ) : null}
            </div>
            {ensRecord ? (
              <dl className="grid gap-2 text-sm">
                {Object.entries(ensRecord.records).map(([key, value]) => (
                  <div
                    key={key}
                    className="flex flex-wrap justify-between gap-2"
                  >
                    <dt className="font-mono text-xs text-zinc-500">{key}</dt>
                    <dd className="text-right">{value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="text-sm text-zinc-500">No ENS record found.</p>
            )}
          </Card>
        </div>
      </div>
    </main>
  );
}
