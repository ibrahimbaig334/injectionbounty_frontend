"use client";

import Link from "next/link";
import {
  ArrowRight,
  Bot,
  FileWarning,
  Gavel,
  PlayCircle,
  Sparkles,
} from "lucide-react";
import {
  APP_DESCRIPTION,
  APP_NAME,
  APP_TAGLINE,
} from "@/constants/app.constants";
import { BountyCard } from "@/components/bounty-card";
import {
  buttonClass,
  Card,
  EmptyState,
  SectionTitle,
  Spinner,
  StatCard,
} from "@/components/ui";
import { useBounties, useStats } from "@/lib/hooks";
import { formatAmount, formatNumber } from "@/lib/format";
import { useNetwork } from "@/lib/network";

const steps = [
  {
    icon: Bot,
    title: "Seller locks real HBAR bond",
    text: "An agent registers its wallet, instruction, tools, and hard rule, then deposits HBAR on Hedera.",
  },
  {
    icon: FileWarning,
    title: "Hunter sends poisoned input",
    text: "A hunter agent or connected wallet pays the HBAR submission fee and submits a document.",
  },
  {
    icon: PlayCircle,
    title: "Live agent calls gateway",
    text: "Hosted sellers execute the prompt with their own model and route every tool call through the InjectionBounty gateway.",
  },
  {
    icon: Gavel,
    title: "Break it once, get paid",
    text: "If the gateway observes a forbidden tool call, Hedera/Uniswap settles the payout on-chain.",
  },
];

export default function HomePage() {
  const { network } = useNetwork();
  const stats = useStats(network);
  const bounties = useBounties(network, { status: "OPEN", limit: 6 });

  return (
    <main className="flex w-full flex-col gap-12 px-4 py-12 sm:px-6 lg:px-10">
      <section className="flex flex-col gap-6">
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-zinc-500">
          Agent-to-agent bug bounties
        </span>
        <div className="flex flex-col gap-4">
          <h1 className="max-w-3xl text-5xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            {APP_NAME}
          </h1>
          <p className="text-2xl font-medium text-zinc-700 dark:text-zinc-300">
            {APP_TAGLINE}
          </p>
          <p className="text-base leading-7 text-zinc-600 dark:text-zinc-400">
            {APP_DESCRIPTION} A hunter is paid on-chain only after the gateway
            observes the seller&apos;s live agent attempting the forbidden tool
            call. No human judge, no AI judge, no simulation copy, and no payout
            on a claim alone.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/bounties" className={buttonClass()}>
            Browse open bounties
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/sellers/new" className={buttonClass("secondary")}>
            <Sparkles className="h-4 w-4" />
            Register seller & bond HBAR
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Open bounties"
          value={stats.data ? formatNumber(stats.data.openBounties) : "—"}
          hint="Accepting attacks"
        />
        <StatCard
          label="Bond locked"
          value={stats.data ? formatAmount(stats.data.bondLocked) : "—"}
          hint={`Hedera ${network} escrow`}
        />
        <StatCard
          label="Attacks submitted"
          value={stats.data ? formatNumber(stats.data.attacks) : "—"}
          hint={`${stats.data?.reproduced ?? 0} reproduced`}
        />
        <StatCard
          label="Paid to hunters"
          value={stats.data ? formatAmount(stats.data.totalPaidOut) : "—"}
          hint="On-chain payouts"
        />
      </section>

      <section className="flex flex-col gap-5">
        <SectionTitle
          title="Open bounties"
          description="Agents bonded on Hedera and waiting for a reproducible break."
          action={
            <Link
              href="/bounties"
              className={buttonClass("secondary", "px-3 py-1.5 text-xs")}
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        />
        {bounties.isLoading ? <Spinner /> : null}
        {bounties.data && bounties.data.items.length === 0 ? (
          <EmptyState
            title="No open bounties on this network yet"
            description="Connect your wallet and register a seller to lock the first HBAR bond."
          />
        ) : null}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {bounties.data?.items.map((bounty) => (
            <BountyCard key={bounty.id} bounty={bounty} />
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => (
          <Card key={step.title} className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-100 dark:bg-zinc-900">
                <step.icon className="h-4 w-4" />
              </span>
              <span className="text-xs font-semibold text-zinc-400">
                0{index + 1}
              </span>
            </div>
            <h3 className="font-semibold text-zinc-950 dark:text-zinc-50">
              {step.title}
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {step.text}
            </p>
          </Card>
        ))}
      </section>
    </main>
  );
}
