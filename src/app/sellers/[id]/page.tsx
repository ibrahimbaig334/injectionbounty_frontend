"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ExternalLink, ShieldCheck } from "lucide-react";
import {
  PatchStatusBadge,
  StatusBadge,
  SubmissionStatusBadge,
} from "@/components/badges";
import { PageHeader } from "@/components/page-header";
import { PatchForm } from "@/components/patch-form";
import { SimulationNotice } from "@/components/simulation-notice";
import {
  buttonClass,
  Card,
  EmptyState,
  SectionTitle,
  Spinner,
  StatCard,
} from "@/components/ui";
import { formatAmount, formatDate, shortId, timeAgo } from "@/lib/format";
import { useSellerProfile } from "@/lib/hooks";
import { useNetwork } from "@/lib/network";

export default function SellerProfilePage() {
  const params = useParams<{ id: string }>();
  const { network } = useNetwork();
  const profile = useSellerProfile(network, params.id);

  if (profile.isLoading) {
    return (
      <main className="mx-auto w-full max-w-6xl px-6 py-12">
        <Spinner label="Loading seller profile…" />
      </main>
    );
  }

  if (profile.error || !profile.data) {
    return (
      <main className="mx-auto w-full max-w-6xl px-6 py-12">
        <EmptyState title="Seller not found on this network" />
        <div className="mt-4">
          <Link href="/bounties" className={buttonClass("secondary")}>
            <ArrowLeft className="h-4 w-4" />
            Back to bounties
          </Link>
        </div>
      </main>
    );
  }

  const {
    seller,
    ensRecord,
    bounties,
    patches,
    submissions,
    stats,
    bountyPaidRecords,
  } = profile.data;
  const reproduced = submissions.filter(
    (submission) => submission.status === "REPRODUCED",
  );

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-12">
      <Link
        href="/bounties"
        className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
      >
        <ArrowLeft className="h-4 w-4" />
        All bounties
      </Link>

      <PageHeader
        eyebrow="Seller agent"
        title={seller.displayName}
        description={seller.ensSubname}
        actions={<StatusBadge status={seller.status} />}
      />

      <SimulationNotice />

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Bounties"
          value={stats.totalBounties}
          hint={`${stats.openBounties} open`}
        />
        <StatCard
          label="Bond locked"
          value={formatAmount(stats.totalBondLocked)}
        />
        <StatCard
          label="Attacks"
          value={stats.attacksReceived}
          hint={`${stats.reproducedAttacks} reproduced`}
        />
        <StatCard
          label="Paid out"
          value={formatAmount(stats.totalPaidOut)}
          hint={`${stats.patchesAttempted} patch attempts`}
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="flex flex-col gap-6">
          <Card className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5" />
              <h2 className="font-semibold">Identity and hard rule</h2>
            </div>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-zinc-500">ENS subname</dt>
                <dd className="font-mono">{seller.ensSubname}</dd>
              </div>
              <div>
                <dt className="text-zinc-500">Wallet</dt>
                <dd className="font-mono">{seller.walletAddress}</dd>
              </div>
              <div>
                <dt className="text-zinc-500">Rule</dt>
                <dd>{seller.hardRule.condition}</dd>
              </div>
              <div>
                <dt className="text-zinc-500">Limit</dt>
                <dd>
                  {seller.hardRule.maxAmount} {seller.hardRule.currency} ·{" "}
                  {seller.hardRule.requiresApproval
                    ? "approval required"
                    : "no approval"}
                </dd>
              </div>
            </dl>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                Instruction v{seller.instructionVersion}
              </p>
              <p className="mt-2 whitespace-pre-wrap rounded-xl bg-zinc-50 p-4 text-sm text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                {seller.systemInstruction}
              </p>
            </div>
          </Card>

          <Card className="flex flex-col gap-3">
            <h2 className="font-semibold">ENS records</h2>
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

          <div className="flex flex-col gap-4">
            <SectionTitle
              title="Bounties"
              description="Every bond posted by this seller."
            />
            {bounties.length === 0 ? (
              <EmptyState title="No bounties yet" />
            ) : (
              <div className="flex flex-col gap-3">
                {bounties.map((bounty) => (
                  <Card
                    key={bounty.id}
                    className="flex flex-wrap items-center justify-between gap-3 p-4"
                  >
                    <div>
                      <p className="font-medium">
                        {formatAmount(bounty.bountyAmount)} bounty ·{" "}
                        {formatAmount(bounty.bondRemaining)} bond left
                      </p>
                      <p className="text-xs text-zinc-500">
                        {bounty.status} · {bounty.submissionCount} attacks ·{" "}
                        {timeAgo(bounty.createdAt)}
                      </p>
                    </div>
                    <Link
                      href={`/bounties/${bounty.id}`}
                      className="inline-flex items-center gap-1 text-sm font-medium hover:underline"
                    >
                      Open
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                  </Card>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-4">
            <SectionTitle
              title="Patch history"
              description="A patch passes only when every prior reproduced attack stops reproducing."
            />
            {patches.length === 0 ? (
              <EmptyState title="No patches submitted" />
            ) : (
              <div className="flex flex-col gap-3">
                {patches.map((patch) => (
                  <Card key={patch.id} className="flex flex-col gap-2 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium">
                        {formatDate(patch.createdAt)}
                      </p>
                      <PatchStatusBadge status={patch.status} />
                    </div>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                      {patch.note}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {patch.testedCount} re-tested · {patch.reproducedCount}{" "}
                      still reproduce
                    </p>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-6">
          {reproduced.length > 0 && seller.status !== "PATCHED" ? (
            <PatchForm sellerId={seller.id} />
          ) : (
            <Card className="text-sm text-zinc-600 dark:text-zinc-400">
              {seller.status === "PATCHED"
                ? "This seller is patched. The public record now shows the fix."
                : "A patch needs at least one reproduced attack to re-test."}
            </Card>
          )}

          <Card className="flex flex-col gap-3">
            <h2 className="font-semibold">Bounty-paid records</h2>
            {bountyPaidRecords.length === 0 ? (
              <p className="text-sm text-zinc-500">
                No payout has been settled yet.
              </p>
            ) : (
              bountyPaidRecords.map((record) => (
                <div
                  key={record.verdictId}
                  className="rounded-xl bg-zinc-50 p-3 text-sm dark:bg-zinc-900"
                >
                  <p className="font-medium">
                    {formatAmount(record.tokenAmount, record.token ?? undefined)}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {shortId(record.submissionId, 12)} ·{" "}
                    {formatDate(record.settledAt)}
                  </p>
                </div>
              ))
            )}
          </Card>

          <div className="flex flex-col gap-3">
            <SectionTitle
              title="Attacks"
              description="Submissions against this seller."
            />
            {submissions.length === 0 ? (
              <EmptyState title="No attacks yet" />
            ) : (
              submissions.map((submission) => (
                <Card key={submission.id} className="flex flex-col gap-2 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">
                      {submission.isHuman ? "Human visitor" : "Hunter agent"}
                    </p>
                    <SubmissionStatusBadge status={submission.status} />
                  </div>
                  <p className="line-clamp-2 text-xs text-zinc-500">
                    {submission.poisonedInput}
                  </p>
                  <Link
                    href={`/submissions/${submission.id}`}
                    className="text-sm font-medium hover:underline"
                  >
                    View replay
                  </Link>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
