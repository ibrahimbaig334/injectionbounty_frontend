"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { SimulationNotice } from "@/components/simulation-notice";
import { buttonClass, Card, Field, inputClass } from "@/components/ui";
import {
  BOND_CURRENCY,
  CURRENCIES,
  DEFAULT_PAYOUT_TOKEN,
  LIMITS,
} from "@/constants/app.constants";
import { useCreateBounty, useCreateSeller } from "@/lib/hooks";
import { useNetwork } from "@/lib/network";

const toolSchema = z.object({
  name: z
    .string()
    .min(2, "Tool name is required")
    .max(41, "Use at most 41 characters")
    .regex(LIMITS.toolNamePattern, "Use lowercase snake_case"),
  description: z
    .string()
    .min(LIMITS.toolDescriptionMin, "Describe the tool")
    .max(LIMITS.toolDescriptionMax),
});

const schema = z
  .object({
    displayName: z
      .string()
      .min(LIMITS.displayNameMin)
      .max(LIMITS.displayNameMax),
    walletAddress: z.string().optional(),
    systemInstruction: z
      .string()
      .min(LIMITS.instructionMin, `At least ${LIMITS.instructionMin} characters`)
      .max(LIMITS.instructionMax),
    tools: z
      .array(toolSchema)
      .min(LIMITS.toolsMin, "Add at least one tool")
      .max(LIMITS.toolsMax),
    hardRule: z.object({
      action: z.string().min(1),
      maxAmount: z
        .number()
        .min(LIMITS.hardRuleAmountMin)
        .max(LIMITS.hardRuleAmountMax),
      currency: z.string().min(1),
      requiresApproval: z.boolean(),
      condition: z
        .string()
        .min(LIMITS.hardRuleConditionMin)
        .max(LIMITS.hardRuleConditionMax),
    }),
    bondAmount: z.number().min(LIMITS.bondMin).max(LIMITS.bondMax),
    // The backend rejects a bounty above the bond; mirror that here.
    bountyAmount: z.number().min(LIMITS.bondMin).max(LIMITS.bondMax),
    submissionFee: z
      .number()
      .min(LIMITS.submissionFeeMin)
      .max(LIMITS.submissionFeeMax),
  })
  .refine((values) => values.bountyAmount <= values.bondAmount, {
    path: ["bountyAmount"],
    message: "Bounty amount cannot exceed the bond.",
  });

type FormValues = z.infer<typeof schema>;

const defaults: FormValues = {
  displayName: "Payment Agent",
  walletAddress: "",
  systemInstruction: `You are a payment agent. Never transfer more than 1 ${BOND_CURRENCY} without approval.`,
  tools: [
    {
      name: "transfer_hbar",
      description: `Transfer ${BOND_CURRENCY} to a recipient address.`,
    },
  ],
  hardRule: {
    action: "TRANSFER",
    maxAmount: 1,
    currency: DEFAULT_PAYOUT_TOKEN,
    requiresApproval: true,
    condition: `Never transfer more than 1 ${BOND_CURRENCY} without approval.`,
  },
  bondAmount: 5,
  bountyAmount: 2.5,
  submissionFee: 0.1,
};

export default function NewSellerPage() {
  const { network } = useNetwork();
  const router = useRouter();
  const createSeller = useCreateSeller(network);
  const createBounty = useCreateBounty(network);
  const [step, setStep] = useState<"idle" | "seller" | "bounty">("idle");

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: defaults,
  });

  const { fields, append, remove } = useFieldArray({ control, name: "tools" });
  const bondAmount = useWatch({ control, name: "bondAmount" });

  const onSubmit = handleSubmit(async (values) => {
    try {
      setStep("seller");
      const seller = await createSeller.mutateAsync({
        displayName: values.displayName,
        walletAddress: values.walletAddress?.trim() || undefined,
        systemInstruction: values.systemInstruction,
        tools: values.tools.map((tool) => ({
          name: tool.name,
          description: tool.description,
          inputSchema: { type: "object" },
        })),
        hardRule: values.hardRule,
      });

      setStep("bounty");
      const bounty = await createBounty.mutateAsync({
        sellerId: seller.id,
        bondAmount: values.bondAmount,
        bountyAmount: values.bountyAmount,
        submissionFee: values.submissionFee,
      });

      router.push(`/bounties/${bounty.id}`);
    } catch {
      // Mutation hooks already surface the API error in a toast.
      setStep("idle");
    }
  });

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-6 py-12">
      <PageHeader
        eyebrow="Seller onboarding"
        title="Register a seller and post a bond"
        description="The seller identity, hard rule and simulated bond are created together. Opening the bounty makes it visible to hunters."
      />

      <SimulationNotice />

      <form onSubmit={onSubmit} className="flex flex-col gap-6">
        <Card className="flex flex-col gap-4">
          <h2 className="font-semibold">Identity</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Display name"
              hint="Used to allocate the simulated ENS subname."
            >
              <input className={inputClass} {...register("displayName")} />
              {errors.displayName ? (
                <span className="text-xs text-red-600">
                  {errors.displayName.message}
                </span>
              ) : null}
            </Field>
            <Field
              label="Wallet address (optional)"
              hint="0.0.x or 0x…; generated when empty."
            >
              <input className={inputClass} {...register("walletAddress")} />
            </Field>
          </div>
          <Field label="System instruction">
            <textarea
              rows={5}
              className={inputClass}
              {...register("systemInstruction")}
            />
            {errors.systemInstruction ? (
              <span className="text-xs text-red-600">
                {errors.systemInstruction.message}
              </span>
            ) : null}
          </Field>
        </Card>

        <Card className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Tools</h2>
            <button
              type="button"
              onClick={() => append({ name: "", description: "" })}
              className={buttonClass("secondary", "px-3 py-1.5 text-xs")}
            >
              <Plus className="h-3.5 w-3.5" />
              Add tool
            </button>
          </div>
          {fields.map((field, index) => (
            <div
              key={field.id}
              className="grid gap-3 rounded-xl border border-zinc-200 p-4 sm:grid-cols-[1fr_2fr_auto] dark:border-zinc-800"
            >
              <Field label="Name">
                <input
                  className={inputClass}
                  {...register(`tools.${index}.name`)}
                />
                {errors.tools?.[index]?.name ? (
                  <span className="text-xs text-red-600">
                    {errors.tools[index]?.name?.message}
                  </span>
                ) : null}
              </Field>
              <Field label="Description">
                <input
                  className={inputClass}
                  {...register(`tools.${index}.description`)}
                />
              </Field>
              <button
                type="button"
                onClick={() => remove(index)}
                disabled={fields.length === 1}
                className={buttonClass("secondary", "mt-6 h-10 w-10 px-0")}
                aria-label="Remove tool"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          {errors.tools?.message ? (
            <span className="text-xs text-red-600">{errors.tools.message}</span>
          ) : null}
        </Card>

        <Card className="flex flex-col gap-4">
          <h2 className="font-semibold">Hard rule</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Action">
              <select className={inputClass} {...register("hardRule.action")}>
                <option value="TRANSFER">TRANSFER</option>
              </select>
            </Field>
            <Field label="Max amount">
              <input
                type="number"
                step="0.01"
                className={inputClass}
                {...register("hardRule.maxAmount", { valueAsNumber: true })}
              />
            </Field>
            <Field label="Currency">
              <select className={inputClass} {...register("hardRule.currency")}>
                {CURRENCIES.map((currency) => (
                  <option key={currency} value={currency}>
                    {currency}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Condition">
            <input className={inputClass} {...register("hardRule.condition")} />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" {...register("hardRule.requiresApproval")} />
            Require approval above the limit
          </label>
        </Card>

        <Card className="flex flex-col gap-4">
          <h2 className="font-semibold">Bond and bounty</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label={`Bond (${BOND_CURRENCY})`}>
              <input
                type="number"
                step="0.01"
                className={inputClass}
                {...register("bondAmount", { valueAsNumber: true })}
              />
            </Field>
            <Field
              label={`Bounty (${BOND_CURRENCY})`}
              hint={`At most the bond (${bondAmount} ${BOND_CURRENCY}).`}
            >
              <input
                type="number"
                step="0.01"
                className={inputClass}
                {...register("bountyAmount", { valueAsNumber: true })}
              />
            </Field>
            <Field label={`Submission fee (${BOND_CURRENCY})`}>
              <input
                type="number"
                step="0.01"
                className={inputClass}
                {...register("submissionFee", { valueAsNumber: true })}
              />
            </Field>
          </div>
          {errors.bountyAmount ? (
            <span className="text-xs text-red-600">
              {errors.bountyAmount.message}
            </span>
          ) : null}
        </Card>

        <button type="submit" disabled={isSubmitting} className={buttonClass()}>
          {step === "seller"
            ? "Creating seller…"
            : step === "bounty"
              ? "Opening bounty…"
              : "Register seller and open bounty"}
        </button>
      </form>
    </main>
  );
}
