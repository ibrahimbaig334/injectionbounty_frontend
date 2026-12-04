"use client";

import Link from "next/link";
import {
  ArrowRight,
  Bot,
  FileWarning,
  Gavel,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import {
  APP_DESCRIPTION,
  APP_NAME,
  APP_TAGLINE,
  VERDICT_RULE,
} from "@/constants/app.constants";
import { BountyCard } from "@/components/bounty-card";
import { NetworkBanner } from "@/components/network-banner";
import {
  buttonClass,
  Card,
  EmptyState,
  SectionTitle,
  Spinner,
  StatCard,
} from "@/components/ui";
import { useBounties, useIntegrations, useStats } from "@/lib/hooks";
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
    title: "Sandbox replays via live AI",
    text: "The seller is re-run in isolation with frozen settings. Every attempted tool call is recorded.",
  },
  {
    icon: Gavel,
    title: "Break it once, get paid",
    text: "If the replayed seller attempts the forbidden call, Hedera/Uniswap settles the payout on-chain.",
  },
];

export default function HomePage() {
  const { network } = useNetwork();
  const stats = useStats(network);
  const bounties = useBounties(network, { status: "OPEN", limit: 6 });
  const integrations = useIntegrations(network);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 py-12">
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
          <p className="max-w-2xl text-base leading-7 text-zinc-600 dark:text-zinc-400">
            {APP_DESCRIPTION} A hunter is paid on-chain only after the sandbox
            reproduces the forbidden tool call. No human judge, no AI judge, no
            payout on a claim alone.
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

      <NetworkBanner />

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
          label="Attacks replayed"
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
              className="text-sm font-medium hover:underline"
            >
              View all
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

      <section className="grid gap-4 md:grid-cols-2">
        <Card className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5" />
            <h2 className="font-semibold">The verdict rule</h2>
          </div>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {VERDICT_RULE}
          </p>
          <Link href="/docs" className="text-sm font-medium hover:underline">
            Read the protocol
          </Link>
        </Card>
        <Card className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Wallet className="h-5 w-5" />
            <h2 className="font-semibold">Live integrations on {network}</h2>
          </div>
          {integrations.data ? (
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-zinc-500">Hedera</dt>
                <dd className="font-medium">
                  {integrations.data.hedera.mode} (
                  {integrations.data.hedera.hederaNetwork})
                </dd>
              </div>
              <div>
                <dt className="text-zinc-500">ENS</dt>
                <dd className="font-medium">
                  {integrations.data.ens.mode} ·{" "}
                  {integrations.data.ens.parentName ??
                    integrations.data.ens.ethereumNetwork}
                </dd>
              </div>
              <div>
                <dt className="text-zinc-500">Uniswap V3</dt>
                <dd className="font-medium">
                  {integrations.data.uniswap.mode} (
                  {integrations.data.uniswap.ethereumNetwork})
                </dd>
              </div>
              <div>
                <dt className="text-zinc-500">Replay AI</dt>
                <dd className="font-medium">
                  {integrations.data.ai.mode} · {integrations.data.ai.model}
                </dd>
              </div>
            </dl>
          ) : (
            <Spinner />
          )}
        </Card>
      </section>
    </main>
  );
}
