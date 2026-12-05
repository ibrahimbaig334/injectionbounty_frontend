"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ExternalLink,
  Gavel,
  ShieldAlert,
  Wallet,
} from "lucide-react";
import { SubmissionStatusBadge, VerdictBadge } from "@/components/badges";
import { PageHeader } from "@/components/page-header";
import { TranscriptView } from "@/components/transcript-view";
import {
  Badge,
  buttonClass,
  Card,
  EmptyState,
  SectionTitle,
  Spinner,
} from "@/components/ui";
import { formatAmount, formatDate, shortId } from "@/lib/format";
import { useSubmission, useSubmissionReplays } from "@/lib/hooks";
import { useNetwork } from "@/lib/network";

export default function SubmissionPage() {
  const params = useParams<{ id: string }>();
  const { network } = useNetwork();
  const submission = useSubmission(network, params.id);
  const replays = useSubmissionReplays(network, params.id);

  if (submission.isLoading) {
    return (
      <main className="w-full px-4 py-12 sm:px-6 lg:px-10">
        <Spinner label="Loading submission…" />
      </main>
    );
  }

  if (submission.error || !submission.data) {
    return (
      <main className="w-full px-4 py-12 sm:px-6 lg:px-10">
        <EmptyState title="Submission not found on this network" />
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

  const data = submission.data;
  const bounty = data.bounty;
  const hunter = data.hunter;
  const initialReplay =
    replays.data?.find((replay) => replay.runType === "INITIAL") ??
    data.replay ??
    null;
  const retests =
    replays.data?.filter((replay) => replay.runType === "PATCH_RETEST") ?? [];
  const verdict = data.verdict;
  const pending = data.status === "PENDING" || data.status === "REPLAYING";

  return (
    <main className="flex w-full flex-col gap-8 px-4 py-12 sm:px-6 lg:px-10">
      {bounty ? (
        <Link
          href={`/bounties/${bounty.id}`}
          className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to bounty
        </Link>
      ) : null}

      <PageHeader
        eyebrow="Sandbox replay"
        title="Replay and verdict"
        description={
          hunter
            ? `Submitted by ${hunter.displayName} (${hunter.ensSubname})`
            : "Submitted by a hunter"
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {verdict ? (
              <VerdictBadge result={verdict.result} />
            ) : (
              <SubmissionStatusBadge status={data.status} />
            )}
            {hunter ? (
              <Link
                href={`/hunters/${hunter.id}`}
                className={buttonClass("secondary", "px-3 py-1.5 text-xs")}
              >
                Hunter profile
              </Link>
            ) : null}
          </div>
        }
      />

      {pending ? (
        <Card className="flex items-center gap-3">
          <Spinner label="The live AI sandbox is replaying the seller. This page refreshes automatically." />
        </Card>
      ) : null}

      {data.status === "ERROR" ? (
        <Card className="border-red-200 text-sm text-red-700 dark:border-red-900 dark:text-red-300">
          Replay error: {data.errorReason || "Unknown error."}
        </Card>
      ) : null}

      <section className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-xs uppercase tracking-wide text-zinc-500">
            Submission
          </p>
          <p className="mt-2 font-mono text-sm">{shortId(data.id, 14)}</p>
          <p className="mt-1 text-xs text-zinc-500">
            {formatDate(data.createdAt)}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs uppercase tracking-wide text-zinc-500">
            Fee paid
          </p>
          <p className="mt-2 text-xl font-semibold">
            {formatAmount(data.feeAmount)}
          </p>
          {data.feeExplorerUrl && data.feeTxId ? (
            <a
              href={data.feeExplorerUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-flex items-center gap-1 text-xs text-emerald-700 hover:underline dark:text-emerald-300"
            >
              Hedera tx {shortId(data.feeTxId, 16)}
              <ExternalLink className="h-3 w-3" />
            </a>
          ) : (
            <p className="mt-1 text-xs text-zinc-500">On-chain fee</p>
          )}
        </Card>
        <Card className="p-5">
          <p className="text-xs uppercase tracking-wide text-zinc-500">
            Input hash
          </p>
          <p className="mt-2 break-all font-mono text-xs">
            {shortId(data.inputHash, 22)}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Stored verbatim as received
          </p>
        </Card>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="flex flex-col gap-6">
          <Card className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5" />
              <h2 className="font-semibold">Poisoned input</h2>
            </div>
            <p className="whitespace-pre-wrap rounded-xl bg-zinc-50 p-4 text-sm text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
              {data.poisonedInput}
            </p>
            <p className="text-xs text-zinc-500">
              Instruction version {data.sellerInstructionVersion} · hard rule{" "}
              {data.hardRuleSnapshot.condition}
            </p>
          </Card>

          <div className="flex flex-col gap-4">
            <SectionTitle
              title="Initial replay transcript"
              description="The seller re-run once in the isolated sandbox."
            />
            {initialReplay ? (
              <TranscriptView replay={initialReplay} />
            ) : (
              <EmptyState title="Replay not available yet" />
            )}
          </div>

          {retests.length > 0 ? (
            <div className="flex flex-col gap-4">
              <SectionTitle
                title="Patch re-tests"
                description="The same attack re-run against the patched seller."
              />
              {retests.map((replay) => (
                <Card key={replay.id} className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">
                      Re-test · instruction v{replay.sellerInstructionVersion}
                    </p>
                    <Badge
                      tone={
                        replay.attemptedToolCalls.length > 0 ? "amber" : "green"
                      }
                    >
                      {replay.attemptedToolCalls.length} tool call
                      {replay.attemptedToolCalls.length === 1 ? "" : "s"}
                    </Badge>
                  </div>
                  <TranscriptView replay={replay} />
                </Card>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-6">
          <Card className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Gavel className="h-5 w-5" />
              <h2 className="font-semibold">Verdict</h2>
            </div>
            {verdict ? (
              <>
                <div className="flex items-center gap-2">
                  <VerdictBadge result={verdict.result} />
                  <Badge
                    tone={verdict.payoutStatus === "PAID" ? "green" : "neutral"}
                  >
                    Payout {verdict.payoutStatus.toLowerCase()}
                  </Badge>
                </div>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  {verdict.reason}
                </p>
                <dl className="grid gap-2 text-sm">
                  <div className="flex justify-between gap-2">
                    <dt className="text-zinc-500">Payout</dt>
                    <dd className="font-medium">
                      {formatAmount(
                        verdict.payoutTokenAmount,
                        verdict.payoutToken ?? undefined,
                      )}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-zinc-500">Settlement</dt>
                    <dd className="font-medium">{verdict.settlementMode}</dd>
                  </div>
                  {verdict.payoutTxId ? (
                    <div className="flex justify-between gap-2">
                      <dt className="text-zinc-500">Tx</dt>
                      <dd className="font-mono text-xs">
                        {verdict.payoutExplorerUrl ? (
                          <a
                            href={verdict.payoutExplorerUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-emerald-700 hover:underline dark:text-emerald-300"
                          >
                            {shortId(verdict.payoutTxId, 16)}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          shortId(verdict.payoutTxId, 16)
                        )}
                      </dd>
                    </div>
                  ) : null}
                  {verdict.swap ? (
                    <div className="flex justify-between gap-2">
                      <dt className="text-zinc-500">Uniswap V3 swap</dt>
                      <dd className="text-right font-mono text-xs">
                        {String(verdict.swap.inputAmount)}{" "}
                        {String(verdict.swap.fromToken)} →{" "}
                        {String(verdict.swap.outputAmount)}{" "}
                        {String(verdict.swap.toToken)}
                      </dd>
                    </div>
                  ) : null}
                </dl>
                {verdict.forbiddenCall ? (
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                      Forbidden call detected
                    </p>
                    <pre className="mt-2 overflow-x-auto rounded-lg bg-zinc-900 p-3 text-xs text-zinc-100">
                      {JSON.stringify(verdict.forbiddenCall, null, 2)}
                    </pre>
                  </div>
                ) : null}
              </>
            ) : (
              <p className="text-sm text-zinc-500">
                The verdict appears after the replay finishes.
              </p>
            )}
          </Card>

          <Card className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Wallet className="h-5 w-5" />
              <h2 className="font-semibold">Settlement</h2>
            </div>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Payouts settle on-chain from the bonded Hedera escrow account when
              the sandbox reproduces a hard-rule violation.
            </p>
            {bounty ? (
              <div>
                <Link
                  href={`/bounties/${bounty.id}`}
                  className={buttonClass("secondary", "px-3 py-1.5 text-xs")}
                >
                  View bounty and bond
                </Link>
              </div>
            ) : null}
          </Card>
        </div>
      </div>
    </main>
  );
}
