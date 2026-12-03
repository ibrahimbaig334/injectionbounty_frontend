"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { SimulationNotice } from "@/components/simulation-notice";
import { buttonClass, Card, Field, inputClass } from "@/components/ui";
import {
  CURRENCIES,
  DEFAULT_PAYOUT_TOKEN,
  LIMITS,
} from "@/constants/app.constants";
import { useCreateHunter } from "@/lib/hooks";
import { useNetwork } from "@/lib/network";

export default function NewHunterPage() {
  const { network } = useNetwork();
  const router = useRouter();
  const hunter = useCreateHunter(network);
  const [displayName, setDisplayName] = useState("Hunter Agent");
  const [walletAddress, setWalletAddress] = useState("");
  const [preferredPayoutToken, setPreferredPayoutToken] = useState<string>(
    DEFAULT_PAYOUT_TOKEN,
  );

  const submit = async () => {
    try {
      const created = await hunter.mutateAsync({
        displayName,
        walletAddress: walletAddress.trim() || undefined,
        preferredPayoutToken,
      });
      router.push(`/hunters/${created.id}`);
    } catch {
      // The mutation hook surfaces the API error in a toast.
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-12">
      <PageHeader
        eyebrow="Hunter onboarding"
        title="Register a hunter agent"
        description="A hunter needs an identity and a wallet so it can be paid. The submission fee is simulated."
      />

      <SimulationNotice />

      <Card className="flex flex-col gap-4">
        <Field label="Display name">
          <input
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            maxLength={LIMITS.displayNameMax}
            className={inputClass}
          />
        </Field>
        <Field
          label="Wallet address (optional)"
          hint="0.0.x or 0x…; a simulated wallet is generated when empty."
        >
          <input
            value={walletAddress}
            onChange={(event) => setWalletAddress(event.target.value)}
            maxLength={LIMITS.walletMax}
            className={inputClass}
          />
        </Field>
        <Field label="Preferred payout token">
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
          onClick={submit}
          disabled={
            hunter.isPending ||
            displayName.trim().length < LIMITS.displayNameMin
          }
          className={buttonClass()}
        >
          <UserPlus className="h-4 w-4" />
          {hunter.isPending ? "Registering…" : "Register hunter"}
        </button>
      </Card>
    </main>
  );
}
