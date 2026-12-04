"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Gavel } from "lucide-react";
import { SubmissionStatusBadge, VerdictBadge } from "@/components/badges";
import { PageHeader } from "@/components/page-header";
import { Pagination } from "@/components/pagination";
import {
  buttonClass,
  Card,
  EmptyState,
  selectClass,
  Spinner,
} from "@/components/ui";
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
    <main className="flex w-full flex-col gap-8 px-4 py-12 sm:px-6 lg:px-10">
      <PageHeader
        eyebrow="Attack history"
        title="Submissions and replays"
        description="Every poisoned document submitted on this network, stored verbatim and replayed in the isolated live AI sandbox."
      />

      <div className="flex flex-wrap gap-3">
        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          className={`${selectClass} max-w-55`}
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {submissions.isLoading ? <Spinner label="Loading submissions…" /> : null}
      {submissions.data && submissions.data.items.length === 0 ? (
        <EmptyState
          title="No submissions yet"
          description="Open a bounty and submit a poisoned document with a verified HBAR fee."
        />
      ) : null}

      <div className="flex flex-col gap-3">
        {submissions.data?.items.map((submission) => (
          <Card key={submission.id} className="flex flex-col gap-3 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-medium">
                  {submission.hunter?.displayName ??
                    (submission.isHuman ? "Connected wallet" : "Hunter agent")}
                  {submission.bounty?.seller?.displayName
                    ? ` → ${submission.bounty.seller.displayName}`
                    : ""}
                </p>
                <p className="font-mono text-xs text-zinc-500">
                  {shortId(submission.id, 12)} · Fee{" "}
                  {formatAmount(submission.feeAmount)} ·{" "}
                  {timeAgo(submission.createdAt)}
                </p>
              </div>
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

            <div className="flex flex-wrap items-center justify-center gap-2 min-[500px]:justify-end">
              <Link
                href={`/submissions/${submission.id}`}
                className={buttonClass("secondary", "px-3 py-1.5 text-xs")}
              >
                View replay and verdict
                <Gavel className="h-3.5 w-3.5" />
              </Link>
              {submission.bounty ? (
                <Link
                  href={`/bounties/${submission.bounty.id}`}
                  className={buttonClass("secondary", "px-3 py-1.5 text-xs")}
                >
                  Open bounty
                  <ArrowRight className="h-3.5 w-3.5" />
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
