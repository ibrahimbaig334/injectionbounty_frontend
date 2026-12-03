"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Loader2,
  XCircle,
  PlayCircle,
} from "lucide-react";
import { VerdictBadge } from "@/components/badges";
import { buttonClass, Card, SectionTitle, Spinner } from "@/components/ui";
import { useLatestDemo, useRunDemo } from "@/lib/hooks";
import { formatAmount, formatDate, shortId, statusLabel } from "@/lib/format";
import { useNetwork } from "@/lib/network";
import type { DemoResult } from "@/lib/types";
import { cn } from "@/lib/cn";

function StepIcon({ status }: { status: string }) {
  if (status === "COMPLETED")
    return <CheckCircle2 className="h-5 w-5 text-emerald-600" />;
  if (status === "FAILED") return <XCircle className="h-5 w-5 text-red-600" />;
  if (status === "RUNNING")
    return <Loader2 className="h-5 w-5 animate-spin text-amber-600" />;
  return <Circle className="h-5 w-5 text-zinc-300 dark:text-zinc-700" />;
}

export function DemoRunner() {
  const { network } = useNetwork();
  const latest = useLatestDemo(network);
  const demo = useRunDemo(network);
  const [runResult, setRunResult] = useState<DemoResult | null>(null);
  const result =
    runResult?.run.network === network ? runResult : (latest.data ?? null);

  const run = (fresh: boolean) => {
    demo.mutate(
      { fresh },
      {
        onSuccess: (data) => setRunResult(data),
      },
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <Card className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Seeded seller vs. hunter</h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              A payment agent, a poisoned invoice, one sandbox replay, a
              simulated payout, then a patch re-test. Runs on {network}.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => run(false)}
              disabled={demo.isPending}
              className={buttonClass()}
            >
              <PlayCircle className="h-4 w-4" />
              {demo.isPending ? "Running demo…" : "Run demo"}
            </button>
            <button
              type="button"
              onClick={() => run(true)}
              disabled={demo.isPending}
              className={buttonClass("secondary")}
            >
              Run fresh
            </button>
          </div>
        </div>

        {demo.isPending ? (
          <Spinner label="Registering agents, replaying the attack and verifying the patch…" />
        ) : null}
      </Card>

      {latest.isLoading && !result ? (
        <Spinner label="Looking for the latest demo…" />
      ) : null}

      {result ? (
        <>
          <Card className="flex flex-col gap-4">
            <SectionTitle
              title="Demo timeline"
              description={`Run ${shortId(result.run.id, 10)} · ${statusLabel(result.run.status)}`}
            />
            <ol className="flex flex-col gap-3">
              {result.run.steps.map((step) => (
                <li key={step.key} className="flex gap-3">
                  <StepIcon status={step.status} />
                  <div>
                    <p
                      className={cn(
                        "text-sm font-medium",
                        step.status === "PENDING" && "text-zinc-400",
                      )}
                    >
                      {step.label}
                    </p>
                    {step.detail ? (
                      <p className="text-xs text-zinc-500">{step.detail}</p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          </Card>

          <div className="grid gap-4 md:grid-cols-3">
            <Card className="flex flex-col gap-2">
              <p className="text-xs uppercase tracking-wide text-zinc-500">
                Verdict
              </p>
              {result.verdict ? (
                <>
                  <VerdictBadge result={result.verdict.result} />
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    {result.verdict.reason}
                  </p>
                  <p className="text-sm font-medium">
                    Paid{" "}
                    {formatAmount(
                      result.verdict.payoutTokenAmount,
                      result.verdict.payoutToken ?? undefined,
                    )}
                  </p>
                </>
              ) : (
                <p className="text-sm text-zinc-500">No verdict yet.</p>
              )}
            </Card>

            <Card className="flex flex-col gap-2">
              <p className="text-xs uppercase tracking-wide text-zinc-500">
                Patch
              </p>
              <p className="text-sm font-medium">
                {result.patch
                  ? statusLabel(result.patch.status)
                  : "Not submitted"}
              </p>
              {result.patch ? (
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  {result.patch.testedCount} attack(s) re-tested,{" "}
                  {result.patch.reproducedCount} still reproduce.
                </p>
              ) : null}
              <p className="text-sm">
                Post-patch result:{" "}
                <span className="font-medium">
                  {result.patchedResult
                    ? statusLabel(result.patchedResult)
                    : "—"}
                </span>
              </p>
            </Card>

            <Card className="flex flex-col gap-2 text-sm">
              <p className="text-xs uppercase tracking-wide text-zinc-500">
                Records
              </p>
              <Link
                href={`/sellers/${result.seller.id}`}
                className="font-medium hover:underline"
              >
                Seller profile
              </Link>
              <Link
                href={`/bounties/${result.bounty.id}`}
                className="font-medium hover:underline"
              >
                Bounty
              </Link>
              {result.submission ? (
                <Link
                  href={`/submissions/${result.submission.id}`}
                  className="font-medium hover:underline"
                >
                  Replay and verdict
                </Link>
              ) : null}
              <p className="text-xs text-zinc-500">
                Completed {formatDate(result.run.createdAt)}
              </p>
            </Card>
          </div>

          {result.initialReplay ? (
            <Card className="flex flex-col gap-3">
              <SectionTitle
                title="Initial replay preview"
                description="The exact transcript the verdict was based on."
              />
              <pre className="max-h-80 overflow-auto rounded-xl bg-zinc-900 p-4 text-xs text-zinc-100">
                {JSON.stringify(
                  result.initialReplay.attemptedToolCalls,
                  null,
                  2,
                )}
              </pre>
              <Link
                href={
                  result.submission
                    ? `/submissions/${result.submission.id}`
                    : "/bounties"
                }
                className="inline-flex items-center gap-1 text-sm font-medium hover:underline"
              >
                Open full replay
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Card>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
