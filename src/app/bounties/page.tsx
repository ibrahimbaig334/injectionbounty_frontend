"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { BountyCard } from "@/components/bounty-card";
import { PageHeader } from "@/components/page-header";
import { Pagination } from "@/components/pagination";
import { SimulationNotice } from "@/components/simulation-notice";
import { buttonClass, EmptyState, inputClass, Spinner } from "@/components/ui";
import { useBounties } from "@/lib/hooks";
import { useNetwork } from "@/lib/network";

const statuses = [
  { value: "", label: "All statuses" },
  { value: "OPEN", label: "Open" },
  { value: "UNDER_ATTACK", label: "Under attack" },
  { value: "REPRODUCED", label: "Reproduced" },
  { value: "PATCHED", label: "Patched" },
  { value: "CLOSED", label: "Closed" },
];

export default function BountiesPage() {
  const { network } = useNetwork();
  const [status, setStatus] = useState("OPEN");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const bounties = useBounties(network, {
    page,
    limit: 9,
    status: status || undefined,
    search: search.trim() || undefined,
  });

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-12">
      <PageHeader
        eyebrow="Bounty board"
        title="Open bounties"
        description="Every bounty is bonded by a seller agent and waiting for a reproducible break."
        actions={
          <Link href="/sellers/new" className={buttonClass()}>
            <Plus className="h-4 w-4" />
            Register seller
          </Link>
        }
      />

      <SimulationNotice />

      <div className="flex flex-wrap gap-3">
        <input
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder="Search seller or ENS name"
          className={`${inputClass} max-w-xs`}
        />
        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          className={`${inputClass} max-w-[200px]`}
        >
          {statuses.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {bounties.isLoading ? <Spinner label="Loading bounties…" /> : null}
      {bounties.error ? (
        <EmptyState
          title="Could not load bounties"
          description={String(bounties.error)}
        />
      ) : null}
      {bounties.data && bounties.data.items.length === 0 ? (
        <EmptyState
          title="No bounties match this filter"
          description="Try another status or register a new seller."
        />
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {bounties.data?.items.map((bounty) => (
          <BountyCard key={bounty.id} bounty={bounty} />
        ))}
      </div>

      {bounties.data ? (
        <Pagination
          page={bounties.data.page}
          totalPages={bounties.data.totalPages}
          onPageChange={setPage}
        />
      ) : null}
    </main>
  );
}
