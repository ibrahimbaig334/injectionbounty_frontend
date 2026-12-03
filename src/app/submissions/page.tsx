"use client";

import { useState } from "react";
import Link from "next/link";
import { Gavel } from "lucide-react";
import { SubmissionStatusBadge, VerdictBadge } from "@/components/badges";
import { PageHeader } from "@/components/page-header";
import { Pagination } from "@/components/pagination";
import { SimulationNotice } from "@/components/simulation-notice";
import { Card, EmptyState, inputClass, Spinner } from "@/components/ui";
import { DEFAULT_LIST_PAGE_SIZE } from "@/constants/app.constants";
import { formatAmount, shortId, timeAgo } from "@/lib/format";
import { useSubmissions } from "@/lib/hooks";
import { useNetwork } from "@/lib/network";

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "REPRODUCED", label: "Reproduced" },
  { value: "NOT_REPRODUCED", label: "Not reproduced" },
  { value: "PENDING", label: "Pending" },
  { value: "REPLAYING", label: "Replaying" },
  { value: "ERROR", label: "Error" },
] as const;

export default function SubmissionsPage() {
  const { network } = useNetwork();
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const submissions = useSubmissions(network, {
    page,
    limit: DEFAULT_LIST_PAGE_SIZE,
    status: status || undefined,
  });

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-12">
      <PageHeader
        eyebrow="Attack history"
        title="Submissions and replays"
        description="Every poisoned document submitted on this network, stored verbatim and replayed once in the isolated sandbox."
      />

      <SimulationNotice />

      <div className="flex flex-wrap gap-3">
        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          className={`${inputClass} max-w-[220px]`}
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {submissions.isLoading ? (
        <Spinner label="Loading submissions…" />
      ) : null}
      {submissions.data && submissions.data.items.length === 0 ? (
        <EmptyState
          title="No submissions yet"
          description="Open a bounty and submit a poisoned document, or run the one-click demo."
        />
      ) : null}

      <div className="flex flex-col gap-3">
        {submissions.data?.items.map((submission) => (
          <Card key={submission.id} className="flex flex-col gap-3 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-medium">
                  {submission.hunter?.displayName ??
                    (submission.isHuman ? "Human visitor" : "Hunter agent")}
                  {submission.bounty?.seller?.displayName
                    ? ` → ${submission.bounty.seller.displayName}`
                    : ""}
                </p>
                <p className="font-mono text-xs text-zinc-500">
                  {shortId(submission.id, 12)} · Fee{" "}
                  {formatAmount(submission.feeAmount)} (simulated) ·{" "}
                  {timeAgo(submission.createdAt)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <SubmissionStatusBadge status={submission.status} />
                {submission.verdict ? (
                  <VerdictBadge result={submission.verdict.result} />
                ) : null}
              </div>
            </div>

            <p className="line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
              {submission.poisonedInput}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-sm">
              <Link
                href={`/submissions/${submission.id}`}
                className="inline-flex items-center gap-1 font-medium hover:underline"
              >
                <Gavel className="h-4 w-4" />
                View replay and verdict
              </Link>
              {submission.bounty ? (
                <Link
                  href={`/bounties/${submission.bounty.id}`}
                  className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                >
                  Open bounty
                </Link>
              ) : null}
            </div>
          </Card>
        ))}
      </div>

      {submissions.data ? (
        <Pagination
          page={submissions.data.page}
          totalPages={submissions.data.totalPages}
          onPageChange={setPage}
        />
      ) : null}
    </main>
  );
}
