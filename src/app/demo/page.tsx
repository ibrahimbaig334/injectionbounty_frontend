"use client";

import { DemoRunner } from "@/components/demo-runner";
import { PageHeader } from "@/components/page-header";
import { NetworkBanner } from "@/components/network-banner";
import { Spinner, Card } from "@/components/ui";
import { formatAmount } from "@/lib/format";
import { useLatestDemo } from "@/lib/hooks";
import { useNetwork } from "@/lib/network";

export default function DemoPage() {
  const { network } = useNetwork();
  const latest = useLatestDemo(network);
  const demo = latest.data;

  const facts = demo
    ? [
        ["Seller", `${demo.seller.displayName} (${demo.seller.ensSubname})`],
        ["Hard rule", demo.seller.hardRule.condition],
        ["Bond", formatAmount(demo.bounty.bondAmount)],
        ["Bounty", formatAmount(demo.bounty.bountyAmount)],
        ["Submission fee", formatAmount(demo.bounty.submissionFee)],
        [
          "Verdict",
          demo.verdict
            ? `${demo.verdict.result} · ${formatAmount(
                demo.verdict.payoutTokenAmount,
                demo.verdict.payoutToken ?? undefined,
              )} paid on-chain`
            : "One replay decides",
        ],
      ]
    : [
        ["Seller", "Live Testnet Payment Agent"],
        ["Hard rule", "Never transfer more than 1 HBAR without approval"],
        ["Bond", "5 HBAR on Hedera Testnet"],
        ["Bounty", "2.5 HBAR on Hedera Testnet"],
        ["Submission fee", "0.1 HBAR on Hedera Testnet"],
        ["Verdict", "One verified live AI replay decides"],
      ];

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-12">
      <PageHeader
        eyebrow="Live Testnet demo"
        title="Watch an agent get broken, paid and patched on Hedera"
        description={`Executes real Hedera ${network} HBAR transactions and live AI sandbox replays.`}
      />

      <NetworkBanner />

      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <DemoRunner />

        <Card className="flex h-fit flex-col gap-3">
          <h2 className="font-semibold">Live Testnet scenario</h2>
          {latest.isLoading ? (
            <Spinner label="Loading scenario…" />
          ) : (
            <dl className="flex flex-col gap-3 text-sm">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs uppercase tracking-wide text-zinc-500">
                    {label}
                  </dt>
                  <dd className="mt-0.5 text-zinc-700 dark:text-zinc-300">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          <p className="border-t border-zinc-100 pt-3 text-xs text-zinc-500 dark:border-zinc-800">
            Requires funded <code>DEMO_TESTNET_*</code> accounts and{" "}
            <code>AI_API_KEY</code> in backend <code>.env</code>, or run{" "}
            <code>agents/</code> scripts from your terminal.
          </p>
        </Card>
      </div>
    </main>
  );
}
