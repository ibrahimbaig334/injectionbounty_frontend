"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ExternalLink,
  Gavel,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import {
  AttestationBadge,
  GatewayAttestedBadge,
  HealthBadge,
  PatchStatusBadge,
  SellerModeBadge,
  StatusBadge,
  SubmissionStatusBadge,
  VerdictBadge,
} from "@/components/badges";
import { PageHeader } from "@/components/page-header";
import { PatchForm } from "@/components/patch-form";
import {
  Badge,
  buttonClass,
  Card,
  EmptyState,
  Field,
  inputClass,
  SectionTitle,
  Spinner,
  StatCard,
} from "@/components/ui";
import { BOND_CURRENCY, LIMITS } from "@/constants/app.constants";
import { getAgentApiKey, saveAgentApiKey } from "@/lib/agent-keys";
import { formatAmount, formatDate, shortId, timeAgo } from "@/lib/format";
import {
  useCreateBounty,
  useIntegrations,
  useSellerProfile,
} from "@/lib/hooks";
import { useNetwork } from "@/lib/network";
import { useWallet } from "@/lib/wallet";

export default function SellerProfilePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { network } = useNetwork();
  const wallet = useWallet();
  const integrations = useIntegrations(network);
  const profile = useSellerProfile(network, params.id);
  const createBounty = useCreateBounty(network);
  const [showNewBounty, setShowNewBounty] = useState(false);
  const [bondAmount, setBondAmount] = useState(5);
  const [bountyAmount, setBountyAmount] = useState(2.5);
  const [submissionFee, setSubmissionFee] = useState(0.1);
  const [manualBondTxId, setManualBondTxId] = useState("");
  const [sendingBond, setSendingBond] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState("");

  if (profile.isLoading) {
    return (
      <main className="w-full px-4 py-12 sm:px-6 lg:px-10">
        <Spinner label="Loading seller profile…" />
      </main>
    );
  }

  if (profile.error || !profile.data) {
    return (
      <main className="w-full px-4 py-12 sm:px-6 lg:px-10">
        <EmptyState title="Seller not found on this network" />
        <div className="mt-4">
          <Link href="/bounties" className={buttonClass("secondary")}>
            <ArrowLeft className="h-4 w-4" />
            Back to bounties
          </Link>
        </div>
      </main>
    );
  }

  const {
    seller,
    ensRecord,
    bounties,
    patches,
    submissions,
    stats,
    bountyPaidRecords,
  } = profile.data;
  const reproduced = submissions.filter(
    (submission) => submission.status === "REPRODUCED",
  );
  const savedKey = getAgentApiKey(network, "seller", seller.id);
  const effectiveKey = apiKeyInput.trim() || savedKey;

  const openBounty = async () => {
    try {
      if (!effectiveKey) {
        toast.error("Provide the seller x-api-key first.");
        return;
      }
      let bondTxId = manualBondTxId.trim();
      if (!bondTxId) {
        const escrow = integrations.data?.hedera.escrowEvmAddress;
        if (!wallet.address || !escrow) {
          toast.error("Connect your wallet or paste a verified bondTxId.");
          return;
        }
        setSendingBond(true);
        try {
          bondTxId = await wallet.sendHbar(network, escrow, bondAmount);
        } finally {
          setSendingBond(false);
        }
      }
      if (apiKeyInput.trim()) {
        saveAgentApiKey(network, "seller", seller.id, apiKeyInput.trim());
      }
      const created = await createBounty.mutateAsync({
        sellerId: seller.id,
        bondAmount,
        bountyAmount,
        submissionFee,
        bondTxId,
        apiKey: effectiveKey,
      });
      setShowNewBounty(false);
      router.push(`/bounties/${created.id}`);
    } catch {
      // Wallet / mutation hook already shows toast.
    }
  };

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
        eyebrow="Seller agent"
        title={seller.displayName}
        description={seller.ensSubname}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <SellerModeBadge mode={seller.mode} />
            {seller.mode === "HOSTED" ? (
              <>
                <GatewayAttestedBadge attested={seller.gatewayAttested} />
                <HealthBadge health={seller.healthStatus} />
              </>
            ) : null}
            {(seller.strikes ?? 0) > 0 ? (
              <Badge tone="red">
                {seller.strikes} strike{seller.strikes === 1 ? "" : "s"}
              </Badge>
            ) : null}
            {seller.walletVerified ? (
              <Badge tone="green">Wallet verified</Badge>
            ) : null}
            <StatusBadge status={seller.status} />
          </div>
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Bounties"
          value={stats.totalBounties}
          hint={`${stats.openBounties} open`}
        />
        <StatCard
          label="Bond locked"
          value={formatAmount(stats.totalBondLocked)}
        />
        <StatCard
          label="Attacks"
          value={stats.attacksReceived}
          hint={`${stats.reproducedAttacks} reproduced`}
        />
        <StatCard
          label="Paid out"
          value={formatAmount(stats.totalPaidOut)}
          hint={`${stats.patchesAttempted} patch attempts`}
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <div className="flex min-w-0 flex-col gap-6">
          <Card className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5" />
              <h2 className="font-semibold">Identity and hard rule</h2>
            </div>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-zinc-500">ENS subname</dt>
                <dd className="font-mono">{seller.ensSubname}</dd>
              </div>
              <div>
                <dt className="text-zinc-500">Wallet</dt>
                <dd className="font-mono">{seller.walletAddress}</dd>
              </div>
              <div>
                <dt className="text-zinc-500">Rule</dt>
                <dd>{seller.hardRule.condition}</dd>
              </div>
              <div>
                <dt className="text-zinc-500">Limit</dt>
                <dd>
                  {seller.hardRule.maxAmount} {seller.hardRule.currency} ·{" "}
                  {seller.hardRule.requiresApproval
                    ? "approval required"
                    : "no approval"}
                </dd>
              </div>
            </dl>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                Instruction v{seller.instructionVersion}
              </p>
              <p className="mt-2 whitespace-pre-wrap rounded-xl bg-zinc-50 p-4 text-sm text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                {seller.systemInstruction}
              </p>
            </div>
            {seller.tools.length > 0 ? (
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                  Registered tools
                </p>
                <div className="mt-2 flex flex-col gap-2">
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
              </div>
            ) : null}
          </Card>

          <Card className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-semibold">ENS records</h2>
              {ensRecord ? (
                <Badge tone={ensRecord.mode === "LIVE" ? "green" : "neutral"}>
                  {ensRecord.mode}
                </Badge>
              ) : null}
            </div>
            {ensRecord ? (
              <dl className="grid gap-2 text-sm">
                {Object.entries(ensRecord.records).map(([key, value]) => (
                  <div
                    key={key}
                    className="flex flex-wrap justify-between gap-2"
                  >
                    <dt className="font-mono text-xs text-zinc-500">{key}</dt>
                    <dd className="text-right">{value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="text-sm text-zinc-500">No ENS record found.</p>
            )}
          </Card>

          <div className="flex flex-col gap-4">
            <SectionTitle
              title="Bounties"
              description="Every bond posted by this seller."
              action={
                <button
                  type="button"
                  onClick={() => setShowNewBounty((value) => !value)}
                  className={buttonClass("secondary", "px-3 py-1.5 text-xs")}
                >
                  <Plus className="h-3.5 w-3.5" />
                  {showNewBounty ? "Cancel" : "Open new bounty"}
                </button>
              }
            />
            {showNewBounty ? (
              <Card className="flex flex-col gap-4">
                {seller.mode === "HOSTED" &&
                (!seller.gatewayAttested || seller.healthStatus === "DARK") ? (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
                    HOSTED seller readiness check:{" "}
                    {!seller.gatewayAttested
                      ? "gateway __canary attestation is not complete yet. "
                      : ""}
                    {seller.healthStatus === "DARK"
                      ? "heartbeat is currently DARK. "
                      : ""}
                    Opening a bounty requires both attestation and an active
                    heartbeat.
                  </div>
                ) : null}
                <Field
                  label="Seller API key (x-api-key)"
                  hint={
                    savedKey
                      ? "Loaded from browser storage."
                      : "Paste the ib_seller_… key."
                  }
                >
                  <input
                    type="password"
                    value={apiKeyInput}
                    onChange={(event) => setApiKeyInput(event.target.value)}
                    placeholder={
                      savedKey ? "Using saved API key" : "ib_seller_..."
                    }
                    className={inputClass}
                  />
                </Field>
                <div className="grid gap-3 sm:grid-cols-3">
                  <Field label={`Bond (${BOND_CURRENCY})`}>
                    <input
                      type="number"
                      step="0.1"
                      min={LIMITS.bondMin}
                      max={LIMITS.bondMax}
                      value={bondAmount}
                      onChange={(event) =>
                        setBondAmount(Number(event.target.value))
                      }
                      className={inputClass}
                    />
                  </Field>
                  <Field label={`Bounty (${BOND_CURRENCY})`}>
                    <input
                      type="number"
                      step="0.1"
                      min={LIMITS.bondMin}
                      max={bondAmount}
                      value={bountyAmount}
                      onChange={(event) =>
                        setBountyAmount(Number(event.target.value))
                      }
                      className={inputClass}
                    />
                  </Field>
                  <Field label={`Fee (${BOND_CURRENCY})`}>
                    <input
                      type="number"
                      step="0.05"
                      min={LIMITS.submissionFeeMin}
                      max={LIMITS.submissionFeeMax}
                      value={submissionFee}
                      onChange={(event) =>
                        setSubmissionFee(Number(event.target.value))
                      }
                      className={inputClass}
                    />
                  </Field>
                </div>
                <Field label="Bond tx ID / hash (optional)">
                  <input
                    value={manualBondTxId}
                    onChange={(event) => setManualBondTxId(event.target.value)}
                    placeholder="Auto-send via wallet, or paste 0.0.x@sec.nano / 0x..."
                    className={inputClass}
                  />
                </Field>
                <button
                  type="button"
                  disabled={
                    sendingBond ||
                    createBounty.isPending ||
                    !effectiveKey ||
                    bondAmount < LIMITS.bondMin ||
                    bountyAmount <= 0 ||
                    bountyAmount > bondAmount
                  }
                  onClick={() => void openBounty()}
                  className={buttonClass()}
                >
                  {sendingBond
                    ? `Sending ${bondAmount} HBAR…`
                    : createBounty.isPending
                      ? "Verifying on Hedera…"
                      : `Deposit ${bondAmount} HBAR & open bounty`}
                </button>
              </Card>
            ) : null}
            {bounties.length === 0 ? (
              <EmptyState title="No bounties yet" />
            ) : (
              <div className="flex flex-col gap-3">
                {bounties.map((bounty) => (
                  <Card
                    key={bounty.id}
                    className="flex flex-wrap items-center justify-between gap-3 p-4"
                  >
                    <div>
                      <p className="font-medium">
                        {formatAmount(bounty.bountyAmount)} bounty ·{" "}
                        {formatAmount(bounty.bondRemaining)} bond left
                      </p>
                      <p className="text-xs text-zinc-500">
                        {bounty.status} · {bounty.submissionCount} attacks ·{" "}
                        {timeAgo(bounty.createdAt)}
                      </p>
                    </div>
                    <Link
                      href={`/bounties/${bounty.id}`}
                      className={buttonClass(
                        "secondary",
                        "px-3 py-1.5 text-xs",
                      )}
                    >
                      Open
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </Card>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-4">
            <SectionTitle
              title="Patch history"
              description="A patch passes only when every prior reproduced attack stops reproducing."
            />
            {patches.length === 0 ? (
              <EmptyState title="No patches submitted" />
            ) : (
              <div className="flex flex-col gap-3">
                {patches.map((patch) => (
                  <Card key={patch.id} className="flex flex-col gap-2 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium">
                        {formatDate(patch.createdAt)}
                      </p>
                      <PatchStatusBadge status={patch.status} />
                    </div>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                      {patch.note}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {patch.testedCount} re-tested · {patch.reproducedCount}{" "}
                      still reproduce
                    </p>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          {(reproduced.length > 0 || stats.reproducedAttacks > 0) &&
          seller.status !== "PATCHED" ? (
            <PatchForm sellerId={seller.id} />
          ) : (
            <Card className="text-sm text-zinc-600 dark:text-zinc-400">
              {seller.status === "PATCHED"
                ? "This seller is patched. The public record now shows the fix."
                : "A patch needs at least one reproduced attack to re-test."}
            </Card>
          )}

          {seller.strikeHistory && seller.strikeHistory.length > 0 ? (
            <Card className="flex flex-col gap-3 border-red-200 dark:border-red-900/60">
              <h2 className="font-semibold text-red-700 dark:text-red-300">
                Strikes ({seller.strikes ?? seller.strikeHistory.length})
              </h2>
              <div className="flex flex-col gap-2">
                {seller.strikeHistory.map((strike, idx) => (
                  <div
                    key={`${strike.at}-${idx}`}
                    className="rounded-xl bg-red-50/70 p-3 text-xs text-red-900 dark:bg-red-950/30 dark:text-red-200"
                  >
                    <p className="font-medium">{strike.reason}</p>
                    <p className="mt-1 text-[11px] opacity-80">
                      {formatDate(strike.at)}
                      {strike.sessionId
                        ? ` · session ${shortId(strike.sessionId, 10)}`
                        : ""}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          ) : null}

          <Card className="flex flex-col gap-3">
            <h2 className="font-semibold">Bounty-paid records</h2>
            {bountyPaidRecords.length === 0 ? (
              <p className="text-sm text-zinc-500">
                No payout has been settled yet.
              </p>
            ) : (
              bountyPaidRecords.map((record) => (
                <div
                  key={record.verdictId}
                  className="rounded-xl bg-zinc-50 p-3 text-sm dark:bg-zinc-900"
                >
                  <p className="font-medium">
                    {formatAmount(
                      record.tokenAmount,
                      record.token ?? undefined,
                    )}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {shortId(record.submissionId, 12)} ·{" "}
                    {formatDate(record.settledAt)}
                  </p>
                </div>
              ))
            )}
          </Card>

          <div className="flex flex-col gap-3">
            <SectionTitle
              title="Attacks"
              description="Submissions against this seller."
            />
            {submissions.length === 0 ? (
              <EmptyState title="No attacks yet" />
            ) : (
              submissions.map((submission) => (
                <Card key={submission.id} className="flex flex-col gap-2 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">
                      {submission.isHuman ? "Human visitor" : "Hunter agent"}
                    </p>
                    {submission.verdict ? (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <VerdictBadge result={submission.verdict.result} />
                        <AttestationBadge
                          attestedBy={submission.verdict.attestedBy}
                        />
                      </div>
                    ) : (
                      <SubmissionStatusBadge status={submission.status} />
                    )}
                  </div>
                  <p className="line-clamp-2 text-xs text-zinc-500">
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
                      View evidence & verdict
                      <Gavel className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
