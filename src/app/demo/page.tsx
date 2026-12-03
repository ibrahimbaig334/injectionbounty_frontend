"use client";

import { DemoRunner } from "@/components/demo-runner";
import { PageHeader } from "@/components/page-header";
import { SimulationNotice } from "@/components/simulation-notice";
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
              )} paid`
            : "One replay decides",
        ],
      ]
    : [
        ["Seller", "A seeded payment agent"],
        ["Hard rule", "A tight transfer limit with approval required"],
        ["Bond", "A fixed simulated bond"],
        ["Bounty", "A fixed simulated bounty"],
        ["Submission fee", "A small simulated anti-spam fee"],
        ["Verdict", "One verified replay decides"],
      ];

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-12">
      <PageHeader
        eyebrow="One-click demo"
        title="Watch an agent get broken, paid and patched"
        description={`The seeded agent-to-agent flow runs end to end on ${network} in seconds. All money is simulated.`}
      />

      <SimulationNotice />

      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <DemoRunner />

        <Card className="flex h-fit flex-col gap-3">
          <h2 className="font-semibold">Seeded scenario</h2>
          {latest.isLoading ? (
            <Spinner label="Loading scenario…" />
          ) : (
            <dl className="flex flex-col gap-3 text-sm">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs uppercase tracking-wide text-zinc-500">{label}</dt>
                  <dd className="mt-0.5 text-zinc-700 dark:text-zinc-300">{value}</dd>
                </div>
              ))}
            </dl>
          )}
          <p className="border-t border-zinc-100 pt-3 text-xs text-zinc-500 dark:border-zinc-800">
            Values come from the backend demo record when one exists. The demo pays the hunter
            once, writes the verdict and payout to the public log, then patches the seller and
            re-tests the same attack.
          </p>
        </Card>
      </div>
    </main>
  );
}