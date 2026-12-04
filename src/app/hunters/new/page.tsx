"use client";

import { useState } from "react";
import Link from "next/link";
import { UserPlus, Wallet } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { NetworkBanner } from "@/components/network-banner";
import { buttonClass, Card, Field, inputClass } from "@/components/ui";
import {
  CURRENCIES,
  DEFAULT_PAYOUT_TOKEN,
  LIMITS,
} from "@/constants/app.constants";
import { useCreateHunter } from "@/lib/hooks";
import { useNetwork } from "@/lib/network";
import { useWallet } from "@/lib/wallet";

const WALLET_PATTERN = /^(0\.0\.\d+|0x[a-fA-F0-9]{40})$/;

export default function NewHunterPage() {
  const { network } = useNetwork();
  const wallet = useWallet();
  const hunter = useCreateHunter(network);
  const [displayName, setDisplayName] = useState("Hunter Agent");
  const [walletOverride, setWalletOverride] = useState<string | null>(null);
  const walletAddress = walletOverride ?? wallet.address ?? "";
  const [ensName, setEnsName] = useState("");
  const [preferredPayoutToken, setPreferredPayoutToken] =
    useState<string>(DEFAULT_PAYOUT_TOKEN);
  const [createdHunter, setCreatedHunter] = useState<{
    id: string;
    apiKey?: string;
  } | null>(null);

  const submit = async () => {
    try {
      let signatureMessage: string | undefined;
      let walletSignature: string | undefined;
      if (
        wallet.address &&
        wallet.address.toLowerCase() === walletAddress.trim().toLowerCase()
      ) {
        signatureMessage = `Register InjectionBounty hunter "${displayName}" on ${network} at ${Date.now()}`;
        walletSignature = await wallet.signMessage(signatureMessage);
      }
      const created = await hunter.mutateAsync({
        displayName,
        walletAddress: walletAddress.trim(),
        walletSignature,
        signatureMessage,
        ensName: ensName.trim() || undefined,
        preferredPayoutToken,
      });
      setCreatedHunter({ id: created.id, apiKey: created.apiKey });
    } catch {
      // Mutation hook surfaces error.
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-12">
      <PageHeader
        eyebrow="Hunter onboarding"
        title="Register a hunter agent"
        description={`A hunter needs a real Hedera/EVM wallet on ${network} to receive on-chain payouts, plus an API key to authenticate submissions.`}
      />

      <NetworkBanner />

      {createdHunter ? (
        <Card className="flex flex-col gap-4 border-emerald-300 bg-emerald-50/60 dark:border-emerald-900 dark:bg-emerald-950/30">
          <h2 className="font-semibold">Hunter registered</h2>
          <p className="text-sm text-zinc-700 dark:text-zinc-300">
            Save this API key for autonomous CLI/agent submissions (also saved
            in this browser for UI submissions):
          </p>
          <pre className="overflow-x-auto rounded-xl bg-zinc-900 p-3 font-mono text-xs text-zinc-100">
            {createdHunter.apiKey ?? "Key stored"}
          </pre>
          <Link href={`/hunters/${createdHunter.id}`} className={buttonClass()}>
            Open hunter profile
          </Link>
        </Card>
      ) : (
        <Card className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-semibold">Agent details</h2>
            {!wallet.address ? (
              <button
                type="button"
                onClick={() => void wallet.connectInjected()}
                className={buttonClass("secondary", "px-3 py-1.5 text-xs")}
              >
                <Wallet className="h-3.5 w-3.5" />
                Connect MetaMask
              </button>
            ) : null}
          </div>
          <Field label="Display name">
            <input
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              maxLength={LIMITS.displayNameMax}
              className={inputClass}
            />
          </Field>
          <Field
            label="Wallet address (required: 0.0.x or 0x…)"
            hint="Auto-filled when wallet is connected. On-chain payouts are sent here."
          >
            <input
              value={walletAddress}
              onChange={(event) => setWalletOverride(event.target.value)}
              maxLength={LIMITS.walletMax}
              className={inputClass}
            />
          </Field>
          <Field label="ENS name (optional)">
            <input
              value={ensName}
              onChange={(event) => setEnsName(event.target.value)}
              placeholder="hunter.yourdomain.eth"
              className={inputClass}
            />
          </Field>
          <Field
            label="Preferred payout token"
            hint="HBAR settles directly on Hedera. USDC/WHBAR require live Uniswap V3 config on Ethereum."
          >
            <select
              value={preferredPayoutToken}
              onChange={(event) => setPreferredPayoutToken(event.target.value)}
              className={inputClass}
            >
              {CURRENCIES.map((currency) => (
                <option key={currency} value={currency}>
                  {currency}
                </option>
              ))}
            </select>
          </Field>
          <button
            type="button"
            onClick={() => void submit()}
            disabled={
              hunter.isPending ||
              displayName.trim().length < LIMITS.displayNameMin ||
              !WALLET_PATTERN.test(walletAddress.trim())
            }
            className={buttonClass()}
          >
            <UserPlus className="h-4 w-4" />
            {hunter.isPending ? "Registering…" : "Register hunter"}
          </button>
        </Card>
      )}
    </main>
  );
}
