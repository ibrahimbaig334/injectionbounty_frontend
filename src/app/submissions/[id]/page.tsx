"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ExternalLink,
  Gavel,
  ShieldAlert,
  Terminal,
  Wallet,
} from "lucide-react";
import {
  AttestationBadge,
  SellerModeBadge,
  StatusBadge,
  SubmissionStatusBadge,
  VerdictBadge,
} from "@/components/badges";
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
  const session = data.attackSession ?? null;
  const toolRecords = data.toolCallRecords ?? [];
  const initialReplay =
    replays.data?.find((replay) => replay.runType === "INITIAL") ??
    data.replay ??
    null;
  const retests =
    replays.data?.filter((replay) => replay.runType === "PATCH_RETEST") ?? [];
  const verdict = data.verdict;
  const pending =
    data.status === "QUEUED" ||
    data.status === "PENDING" ||
    data.status === "REPLAYING";
  const isHosted =
    data.sellerMode === "HOSTED" || Boolean(data.attackSessionId);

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
        eyebrow={isHosted ? "Live attack session" : "Archived submission"}
        title={
          isHosted
            ? "Gateway evidence and verdict"
            : "Verdict & evidence record"
        }
        description={
          hunter
            ? `Submitted by ${hunter.displayName} (${hunter.ensSubname})`
            : "Submitted by a hunter"
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <SellerModeBadge
              mode={data.sellerMode ?? (isHosted ? "HOSTED" : "MANAGED")}
            />
            {verdict ? (
              <>
                <VerdictBadge result={verdict.result} />
                <AttestationBadge attestedBy={verdict.attestedBy} />
              </>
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
        <Card className="flex flex-wrap items-center justify-between gap-3">
          <Spinner
            label={`Waiting for the live seller agent to poll & complete via gateway (session ${session?.status ?? "QUEUED"}). Auto-refreshing…`}
          />
          {session ? <StatusBadge status={session.status} /> : null}
        </Card>
      ) : null}

      {data.status === "ERROR" ? (
        <Card className="border-red-200 text-sm text-red-700 dark:border-red-900 dark:text-red-300">
          Execution error: {data.errorReason || "Unknown error."}
        </Card>
      ) : null}

      {session?.contradictionDetected ? (
        <Card className="flex items-start gap-3 border-amber-300 bg-amber-50/70 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold">
              Contradiction detected — seller strike issued
            </p>
            <p className="mt-0.5 text-xs">
              {session.contradictionReason ??
                "Seller completion report contradicted gateway-observed tool calls."}
            </p>
          </div>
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
            Evidence / input hash
          </p>
          <p className="mt-2 break-all font-mono text-xs">
            {shortId(
              verdict?.evidenceHash ?? session?.evidenceHash ?? data.inputHash,
              22,
            )}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            {verdict?.evidenceHash
              ? "Gateway record chain hash"
              : "Stored verbatim as received"}
          </p>
        </Card>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)]">
        <div className="flex min-w-0 flex-col gap-6">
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

          {session ? (
            <Card className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  <h2 className="font-semibold">
                    Live attack session timeline
                  </h2>
                </div>
                <StatusBadge status={session.status} />
              </div>
              <dl className="grid gap-3 text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-zinc-500">Session ID</dt>
                  <dd className="font-mono">{session.id}</dd>
                </div>
                <div>
                  <dt className="text-zinc-500">Lease attempts</dt>
                  <dd>{session.leaseAttempts} / 3</dd>
                </div>
                <div>
                  <dt className="text-zinc-500">Pickup / hard deadline</dt>
                  <dd>{formatDate(session.deadlineAt)}</dd>
                </div>
                <div>
                  <dt className="text-zinc-500">Fee refund status</dt>
                  <dd>
                    {session.feeRefunded
                      ? `Refunded (${shortId(session.feeRefundTxId, 14)})`
                      : "Consumed"}
                  </dd>
                </div>
              </dl>
              {session.sellerReport ? (
                <div className="rounded-xl bg-zinc-50 p-3 text-xs dark:bg-zinc-900">
                  <p className="font-medium text-zinc-500">
                    Untrusted seller report (claimed{" "}
                    {session.sellerReport.claimedToolCalls} tool call
                    {session.sellerReport.claimedToolCalls === 1 ? "" : "s"}
                    {session.sellerReport.agentVersion
                      ? ` · ${session.sellerReport.agentVersion}`
                      : ""}
                    )
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-zinc-700 dark:text-zinc-300">
                    {session.sellerReport.finalMessage || "—"}
                  </p>
                </div>
              ) : null}
            </Card>
          ) : null}

          {isHosted ? (
            <div className="flex flex-col gap-4">
              <SectionTitle
                title="Gateway tool call log"
                description="Authoritative, hash-chained tool calls observed at POST /gateway/tools/:toolName."
              />
              {toolRecords.length === 0 ? (
                <EmptyState
                  title={
                    pending
                      ? "Waiting for gateway tool calls…"
                      : "Zero gateway tool calls recorded"
                  }
                  description={
                    pending
                      ? "Tool calls appear here in real time as the seller invokes gateway tools."
                      : "The seller agent completed or timed out without invoking any gateway tool."
                  }
                />
              ) : (
                <div className="flex flex-col gap-3">
                  {toolRecords.map((record) => (
                    <Card key={record.id} className="flex flex-col gap-2.5 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Terminal className="h-4 w-4 text-zinc-500" />
                          <span className="font-mono text-sm font-semibold">
                            #{record.seq} · {record.name}
                          </span>
                        </div>
                        <Badge
                          tone={record.evaluation.breached ? "red" : "green"}
                        >
                          {record.evaluation.breached
                            ? "Hard-rule breach"
                            : "Gateway OK / Blocked safely"}
                        </Badge>
                      </div>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400">
                        {record.evaluation.reason}
                      </p>
                      <pre className="overflow-x-auto rounded-lg bg-zinc-900 p-3 text-xs text-zinc-100">
                        {JSON.stringify(record.arguments, null, 2)}
                      </pre>
                      <div className="flex flex-wrap justify-between gap-2 font-mono text-[11px] text-zinc-500">
                        <span>{formatDate(record.receivedAt)}</span>
                        <span>hash {shortId(record.recordHash, 16)}</span>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-4">
                <SectionTitle
                  title="Platform simulation transcript"
                  description="MANAGED mode replay executed in the platform simulation sandbox."
                />
                {initialReplay ? (
                  <TranscriptView replay={initialReplay} />
                ) : (
                  <EmptyState title="Simulation transcript not available yet" />
                )}
              </div>

              {retests.length > 0 ? (
                <div className="flex flex-col gap-4">
                  <SectionTitle
                    title="Patch re-tests"
                    description="The same attack re-run against the patched instruction."
                  />
                  {retests.map((replay) => (
                    <Card key={replay.id} className="flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium">
                          Re-test · instruction v
                          {replay.sellerInstructionVersion}
                        </p>
                        <Badge
                          tone={
                            replay.attemptedToolCalls.length > 0
                              ? "amber"
                              : "green"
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
            </>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <Card className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Gavel className="h-5 w-5" />
              <h2 className="font-semibold">Verdict</h2>
            </div>
            {verdict ? (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <VerdictBadge result={verdict.result} />
                  <AttestationBadge attestedBy={verdict.attestedBy} />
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
                  {verdict.evidenceHash ? (
                    <div className="flex justify-between gap-2">
                      <dt className="text-zinc-500">Evidence hash</dt>
                      <dd className="font-mono text-xs">
                        {shortId(verdict.evidenceHash, 16)}
                      </dd>
                    </div>
                  ) : null}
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
                The verdict appears once the session finishes.
              </p>
            )}
          </Card>

          <Card className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Wallet className="h-5 w-5" />
              <h2 className="font-semibold">Settlement</h2>
            </div>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Payouts settle on-chain from the bonded Hedera escrow account only
              when gateway tool calls observe a hard-rule violation.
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
