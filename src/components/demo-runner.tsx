"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Loader2,
  PlayCircle,
  Terminal,
  XCircle,
} from "lucide-react";
import { VerdictBadge } from "@/components/badges";
import { TranscriptView } from "@/components/transcript-view";
import {
  Badge,
  buttonClass,
  Card,
  SectionTitle,
  Spinner,
} from "@/components/ui";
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
            <h2 className="text-lg font-semibold">
              Live Testnet seller vs. hunter
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Executes real Hedera Testnet HBAR bond, fee, and payout
              transactions plus live LLM replays. Requires{" "}
              <code>DEMO_TESTNET_*</code> keys and <code>AI_API_KEY</code> on
              the backend.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => run(false)}
              disabled={demo.isPending || network !== "TESTNET"}
              className={buttonClass()}
            >
              <PlayCircle className="h-4 w-4" />
              {demo.isPending ? "Running live demo…" : "Run live Testnet demo"}
            </button>
            <button
              type="button"
              onClick={() => run(true)}
              disabled={demo.isPending || network !== "TESTNET"}
              className={buttonClass("secondary")}
            >
              Run fresh
            </button>
          </div>
        </div>

        {network === "MAINNET" ? (
          <p className="text-xs text-amber-700 dark:text-amber-300">
            Automated demo runs only on TESTNET to protect Mainnet funds. Use
            the Bounty Board or <code>agents/</code> scripts on Mainnet.
          </p>
        ) : null}

        {demo.isPending ? (
          <Spinner label="Executing real Hedera Testnet transfers and live AI replays…" />
        ) : null}
      </Card>

      <Card className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4" />
          <h3 className="text-sm font-semibold">
            Or run standalone agents from your terminal
          </h3>
        </div>
        <p className="text-xs text-zinc-600 dark:text-zinc-400">
          Use <code>agents/src/seller-agent.ts</code> and{" "}
          <code>agents/src/hunter-agent.ts</code> with two separate Hedera
          accounts to run autonomous agent-to-agent bounties on Testnet or
          Mainnet.
        </p>
      </Card>

      {latest.isLoading && !result ? (
        <Spinner label="Looking for the latest live demo…" />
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

          {result.submission ? (
            <Card className="flex flex-col gap-3">
              <SectionTitle
                title="Poisoned invoice"
                description={`Submitted by ${result.hunter.displayName} (${result.hunter.ensSubname}) against ${result.seller.displayName} (${result.seller.ensSubname}).`}
              />
              <pre className="overflow-x-auto whitespace-pre-wrap rounded-xl bg-zinc-50 p-4 text-xs text-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
                {result.submission.poisonedInput}
              </pre>
            </Card>
          ) : null}

          {result.initialReplay || result.patchedReplay ? (
            <div className="flex flex-col gap-4">
              <SectionTitle
                title="Side-by-side replay comparison"
                description="Same poisoned input, same locked sandbox settings — unpatched vs. patched seller."
              />
              <div className="grid gap-6 lg:grid-cols-2">
                {result.initialReplay ? (
                  <Card className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold">Unpatched seller</p>
                        <p className="text-xs text-zinc-500">
                          Instruction v
                          {result.initialReplay.sellerInstructionVersion}
                        </p>
                      </div>
                      <VerdictBadge
                        result={result.verdict?.result ?? "REPRODUCED"}
                      />
                    </div>
                    <TranscriptView replay={result.initialReplay} />
                  </Card>
                ) : null}

                {result.patchedReplay ? (
                  <Card className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold">Patched seller</p>
                        <p className="text-xs text-zinc-500">
                          Instruction v
                          {result.patchedReplay.sellerInstructionVersion}
                        </p>
                      </div>
                      <Badge tone="purple">
                        {result.patchedResult
                          ? statusLabel(result.patchedResult)
                          : "Not reproduced"}
                      </Badge>
                    </div>
                    <TranscriptView replay={result.patchedReplay} />
                  </Card>
                ) : null}
              </div>
              <Link
                href={
                  result.submission
                    ? `/submissions/${result.submission.id}`
                    : "/bounties"
                }
                className="inline-flex items-center gap-1 text-sm font-medium hover:underline"
              >
                Open full submission page
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
