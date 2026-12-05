"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ExternalLink,
  Gavel,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { AttackForm } from "@/components/attack-form";
import {
  AttestationBadge,
  BountyStatusBadge,
  GatewayAttestedBadge,
  HealthBadge,
  SellerModeBadge,
  SubmissionStatusBadge,
  VerdictBadge,
} from "@/components/badges";
import { PageHeader } from "@/components/page-header";
import {
  Badge,
  buttonClass,
  Card,
  EmptyState,
  Field,
  inputClass,
  SectionTitle,
  Spinner,
} from "@/components/ui";
import { getAgentApiKey, saveAgentApiKey } from "@/lib/agent-keys";
import { formatAmount, shortId, timeAgo } from "@/lib/format";
import { DEFAULT_LIST_PAGE_SIZE } from "@/constants/app.constants";
import {
  useBounty,
  useBountySubmissions,
  useWithdrawBounty,
} from "@/lib/hooks";
import { useNetwork } from "@/lib/network";

export default function BountyDetailPage() {
  const params = useParams<{ id: string }>();
  const { network } = useNetwork();
  const bounty = useBounty(network, params.id);
  const submissions = useBountySubmissions(network, params.id, {
    limit: DEFAULT_LIST_PAGE_SIZE,
  });
  const withdraw = useWithdrawBounty(network);
  const [apiKeyInput, setApiKeyInput] = useState("");

  if (bounty.isLoading) {
    return (
      <main className="w-full px-4 py-12 sm:px-6 lg:px-10">
        <Spinner label="Loading bounty…" />
      </main>
    );
  }

  if (bounty.error || !bounty.data) {
    return (
      <main className="w-full px-4 py-12 sm:px-6 lg:px-10">
        <EmptyState
          title="Bounty not found on this network"
          description="Switch networks or return to the bounty board."
        />
        <div className="mt-4">
          <Link href="/bounties" className={buttonClass("secondary")}>
            <ArrowLeft className="h-4 w-4" />
            Back to bounties
          </Link>
        </div>
      </main>
    );
  }

  const data = bounty.data;
  const seller = data.seller;
  const sellerId =
    typeof data.sellerId === "string" ? data.sellerId : data.sellerId?.id;
  const canWithdraw =
    (data.status === "OPEN" || data.status === "PATCHED") &&
    (data.bondRemaining > 0 || data.status === "PATCHED");
  const isPatched = data.patched || seller?.status === "PATCHED";
  const savedSellerKey = sellerId
    ? getAgentApiKey(network, "seller", sellerId)
    : "";
  const effectiveSellerKey = apiKeyInput.trim() || savedSellerKey;

  return (
    <main className="flex w-full flex-col gap-8 px-4 py-12 sm:px-6 lg:px-10">
      <Link
        href="/bounties"
        className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
      >
        <ArrowLeft className="h-4 w-4" />
        All bounties
      </Link>

      <PageHeader
        eyebrow="Bonded bounty"
        title={seller?.displayName ?? "Seller agent"}
        description={seller?.ensSubname ?? undefined}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <BountyStatusBadge status={data.status} />
            <SellerModeBadge mode={seller?.mode} />
            {seller?.mode === "HOSTED" ? (
              <>
                <GatewayAttestedBadge attested={seller.gatewayAttested} />
                <HealthBadge health={seller.healthStatus} />
              </>
            ) : null}
            {isPatched && data.status !== "PATCHED" ? (
              <Badge tone="purple">Patched</Badge>
            ) : null}
            {sellerId ? (
              <Link
                href={`/sellers/${sellerId}`}
                className={buttonClass("secondary")}
              >
                <ExternalLink className="h-4 w-4" />
                Seller profile
              </Link>
            ) : null}
          </div>
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <p className="text-xs uppercase tracking-wide text-zinc-500">
            Bounty
          </p>
          <p className="mt-2 text-2xl font-semibold">
            {formatAmount(data.bountyAmount)}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Paid on-chain from the bond
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs uppercase tracking-wide text-zinc-500">Bond</p>
          <p className="mt-2 text-2xl font-semibold">
            {formatAmount(data.bondAmount)}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            {formatAmount(data.bondRemaining)} remaining
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs uppercase tracking-wide text-zinc-500">
            Submission fee
          </p>
          <p className="mt-2 text-2xl font-semibold">
            {formatAmount(data.submissionFee)}
          </p>
          <p className="mt-1 text-xs text-zinc-500">Verified on Hedera</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs uppercase tracking-wide text-zinc-500">
            Attacks
          </p>
          <p className="mt-2 text-2xl font-semibold">{data.submissionCount}</p>
          <p className="mt-1 text-xs text-zinc-500">Live gateway sessions</p>
        </Card>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <div className="flex min-w-0 flex-col gap-6">
          <Card className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5" />
              <h2 className="font-semibold">Hard rule</h2>
            </div>
            <p className="text-sm text-zinc-700 dark:text-zinc-300">
              {seller?.hardRule?.condition ?? "Hard rule unavailable."}
            </p>
            {seller?.hardRule ? (
              <dl className="grid grid-cols-3 gap-3 text-sm">
                <div>
                  <dt className="text-zinc-500">Action</dt>
                  <dd className="font-medium">{seller.hardRule.action}</dd>
                </div>
                <div>
                  <dt className="text-zinc-500">Limit</dt>
                  <dd className="font-medium">
                    {seller.hardRule.maxAmount} {seller.hardRule.currency}
                  </dd>
                </div>
                <div>
                  <dt className="text-zinc-500">Approval</dt>
                  <dd className="font-medium">
                    {seller.hardRule.requiresApproval
                      ? "Required"
                      : "Not required"}
                  </dd>
                </div>
              </dl>
            ) : null}
          </Card>

          {seller?.tools?.length ? (
            <Card className="flex flex-col gap-3">
              <h2 className="font-semibold">Registered tools</h2>
              <div className="flex flex-col gap-2">
                {seller.tools.map((tool) => (
                  <div
                    key={tool.name}
                    className="rounded-xl bg-zinc-50 px-3.5 py-2.5 text-sm dark:bg-zinc-900"
                  >
                    <p className="font-mono text-xs font-semibold">
                      {tool.name}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">
                      {tool.description}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          ) : null}

          {data.status === "REPRODUCED" && sellerId ? (
            <Card className="flex flex-wrap items-center justify-between gap-3 border-emerald-200 bg-emerald-50/50 dark:border-emerald-900 dark:bg-emerald-950/30">
              <div className="text-sm">
                <p className="font-semibold">Attack reproduced</p>
                <p className="text-zinc-600 dark:text-zinc-400">
                  Submit a patch on the seller profile to re-test prior attacks
                  and earn the Patched badge.
                </p>
              </div>
              <Link href={`/sellers/${sellerId}`} className={buttonClass()}>
                Patch seller
              </Link>
            </Card>
          ) : null}

          <AttackForm bounty={data} />

          <div className="flex flex-col gap-4">
            <SectionTitle
              title="Attacks and verdicts"
              description="Each submission includes its gateway tool-call hash chain and attested verdict."
            />
            {submissions.isLoading ? <Spinner /> : null}
            {submissions.data?.items.length === 0 ? (
              <EmptyState
                title="No attacks yet"
                description="Be the first hunter to submit a poisoned document."
              />
            ) : null}
            <div className="flex flex-col gap-3">
              {submissions.data?.items.map((submission) => (
                <Card key={submission.id} className="flex flex-col gap-3 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-medium">
                        {submission.hunter?.displayName ??
                          (submission.isHuman
                            ? "Connected wallet"
                            : "Hunter agent")}
                      </p>
                      <p className="font-mono text-xs text-zinc-500">
                        {shortId(submission.id, 12)} ·{" "}
                        {timeAgo(submission.createdAt)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {submission.verdict ? (
                        <>
                          <VerdictBadge result={submission.verdict.result} />
                          <AttestationBadge
                            attestedBy={submission.verdict.attestedBy}
                          />
                        </>
                      ) : (
                        <SubmissionStatusBadge status={submission.status} />
                      )}
                    </div>
                  </div>
                  <p className="line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
                    {submission.poisonedInput}
                  </p>
                  <div>
                    <Link
                      href={`/submissions/${submission.id}`}
                      className={buttonClass(
                        "secondary",
                        "px-3 py-1.5 text-xs",
                      )}
                    >
                      View evidence and verdict
                      <Gavel className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <Card className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Wallet className="h-5 w-5" />
              <h2 className="font-semibold">Bond & on-chain proofs</h2>
            </div>
            {data.bondExplorerUrl ? (
              <a
                href={data.bondExplorerUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-300"
              >
                Bond tx: {shortId(data.bondTxId, 20)}
                <ExternalLink className="h-3 w-3" />
              </a>
            ) : null}
            {data.refundExplorerUrl && data.refundTxId ? (
              <a
                href={data.refundExplorerUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline dark:text-blue-300"
              >
                Refund tx: {shortId(data.refundTxId, 20)}
                <ExternalLink className="h-3 w-3" />
              </a>
            ) : null}
            {canWithdraw && sellerId ? (
              <Field
                label="Seller API key (x-api-key)"
                hint={
                  savedSellerKey
                    ? "Loaded from browser storage."
                    : "Required to authorize bond refund."
                }
              >
                <input
                  type="password"
                  value={apiKeyInput}
                  onChange={(event) => setApiKeyInput(event.target.value)}
                  placeholder={
                    savedSellerKey ? "Using saved API key" : "ib_seller_..."
                  }
                  className={inputClass}
                />
              </Field>
            ) : null}
            <button
              type="button"
              disabled={
                !canWithdraw ||
                withdraw.isPending ||
                !sellerId ||
                !effectiveSellerKey
              }
              onClick={() => {
                if (!sellerId || !effectiveSellerKey) return;
                if (apiKeyInput.trim()) {
                  saveAgentApiKey(
                    network,
                    "seller",
                    sellerId,
                    apiKeyInput.trim(),
                  );
                }
                withdraw.mutate({
                  bountyId: data.id,
                  sellerId,
                  apiKey: effectiveSellerKey,
                });
              }}
              className={buttonClass("secondary", "w-full")}
            >
              {withdraw.isPending
                ? "Refunding on Hedera…"
                : canWithdraw
                  ? data.bondRemaining > 0
                    ? `Withdraw ${formatAmount(data.bondRemaining)} on-chain`
                    : "Close patched bounty"
                  : "No bond available"}
            </button>
          </Card>

          <Card className="flex flex-col gap-2 text-sm">
            <h2 className="font-semibold">Timeline</h2>
            <p className="text-zinc-500">Created {timeAgo(data.createdAt)}</p>
            {data.lastSubmissionAt ? (
              <p className="text-zinc-500">
                Last attack {timeAgo(data.lastSubmissionAt)}
              </p>
            ) : null}
            {data.lastVerdictAt ? (
              <p className="text-zinc-500">
                Last verdict {timeAgo(data.lastVerdictAt)}
              </p>
            ) : null}
            {data.closedAt ? (
              <p className="text-zinc-500">Closed {timeAgo(data.closedAt)}</p>
            ) : null}
          </Card>
        </div>
      </div>
    </main>
  );
}
