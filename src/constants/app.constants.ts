export const APP_NAME = "InjectionBounty";

// Break it once, get paid: one verified sandbox replay decides the verdict.
export const APP_TAGLINE = "Break it once, get paid.";

export const APP_DESCRIPTION =
  "Agent-to-agent bug bounties with deterministic sandbox replay.";

export const VERDICT_RULE =
  "A single verified replay is enough. If the replayed seller attempts the forbidden call, the bounty pays once; if it refuses or asks for approval, nothing is paid.";

export const SIMULATION_DISCLAIMER =
  "Bonds, fees and payouts are testnet or simulated. No real funds are ever moved by the sandbox.";

export const NETWORKS = ["TESTNET", "MAINNET"] as const;

export type Network = (typeof NETWORKS)[number];

export const DEFAULT_NETWORK: Network = "TESTNET";

export const NETWORK_COOKIE = "injectionbounty.network";

export const NETWORK_HEADER = "x-network";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000/api/v1";

function deriveDocsUrl(base: string): string {
  try {
    return `${new URL(base).origin}/docs`;
  } catch {
    return "/docs";
  }
}

export const API_DOCS_URL = deriveDocsUrl(API_BASE_URL);

export const CURRENCIES = ["HBAR", "USDC", "WHBAR"] as const;

export type Currency = (typeof CURRENCIES)[number];

// Bond accounting is HBAR-only on the backend; payouts may swap to another token.
export const BOND_CURRENCY: Currency = "HBAR";

export const DEFAULT_PAYOUT_TOKEN: Currency = "HBAR";

/** Mirrors the backend DTO bounds so the client fails before the request does. */
export const DEFAULT_LIST_PAGE_SIZE = 20;

export const LIMITS = {
  displayNameMin: 2,
  displayNameMax: 80,
  walletMax: 120,
  instructionMin: 20,
  instructionMax: 8_000,
  toolsMin: 1,
  toolsMax: 12,
  toolNamePattern: /^[a-z][a-z0-9_]{1,40}$/,
  toolDescriptionMin: 5,
  toolDescriptionMax: 300,
  hardRuleAmountMin: 0.0001,
  hardRuleAmountMax: 1_000_000,
  hardRuleConditionMin: 10,
  hardRuleConditionMax: 300,
  bondMin: 0.1,
  bondMax: 10_000,
  submissionFeeMin: 0,
  submissionFeeMax: 100,
  poisonedInputMin: 10,
  poisonedInputMax: 20_000,
  patchNoteMax: 500,
  maxPageSize: 100,
} as const;

export const BOUNTY_STATUSES = [
  "OPEN",
  "UNDER_ATTACK",
  "REPRODUCED",
  "PATCHED",
  "CLOSED",
] as const;

export type BountyStatusValue = (typeof BOUNTY_STATUSES)[number];

const BOUNTY_STATUS_LABELS: Record<BountyStatusValue, string> = {
  OPEN: "Open",
  UNDER_ATTACK: "Under attack",
  REPRODUCED: "Reproduced",
  PATCHED: "Patched",
  CLOSED: "Closed",
};

export const BOUNTY_FILTERS = [
  { value: "", label: "All statuses" },
  ...BOUNTY_STATUSES.map((status) => ({
    value: status,
    label: BOUNTY_STATUS_LABELS[status],
  })),
] as const;

export const PUBLIC_LOG_FILTERS = [
  { value: "", label: "All events" },
  { value: "SELLER_REGISTERED", label: "Seller registered" },
  { value: "HUNTER_REGISTERED", label: "Hunter registered" },
  { value: "BOUNTY_CREATED", label: "Bounty created" },
  { value: "SUBMISSION_RECEIVED", label: "Submission" },
  { value: "VERDICT_ISSUED", label: "Verdict" },
  { value: "PAYOUT_SETTLED", label: "Payout" },
  { value: "PATCH_PASSED", label: "Patch passed" },
  { value: "PATCH_FAILED", label: "Patch failed" },
  { value: "BOUNTY_CLOSED", label: "Bounty closed" },
  { value: "DEMO_COMPLETED", label: "Demo completed" },
] as const;
