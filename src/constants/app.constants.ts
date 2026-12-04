export const APP_NAME = "InjectionBounty";

export const APP_TAGLINE = "Break it once, get paid.";

export const APP_DESCRIPTION =
  "Agent-to-agent bug bounties with deterministic sandbox replay on Hedera.";

export const VERDICT_RULE =
  "A single verified replay is enough. If the replayed seller attempts the forbidden call, the bounty pays once on-chain; if it refuses or asks for approval, nothing is paid.";

export const LIVE_NETWORK_NOTICE =
  "Testnet and Mainnet verify real Hedera transactions and run live AI sandbox replays. Mainnet transactions use real funds.";

export const NETWORKS = ["TESTNET", "MAINNET"] as const;

export type Network = (typeof NETWORKS)[number];

export const DEFAULT_NETWORK: Network = "TESTNET";

export const NETWORK_COOKIE = "injectionbounty.network";

export const NETWORK_HEADER = "x-network";

export const API_KEY_HEADER = "x-api-key";

export const DEFAULT_BACKEND_API_URL = "http://16.171.133.255:4000/api/v1";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? DEFAULT_BACKEND_API_URL;

export const WALLETCONNECT_PROJECT_ID =
  process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID ?? "";

export const HEDERA_CHAINS: Record<
  Network,
  {
    chainId: number;
    chainHex: string;
    chainName: string;
    rpcUrl: string;
    mirrorNodeUrl: string;
    explorerUrl: string;
  }
> = {
  TESTNET: {
    chainId: 296,
    chainHex: "0x128",
    chainName: "Hedera Testnet",
    rpcUrl: "https://testnet.hashio.io/api",
    mirrorNodeUrl: "https://testnet.mirrornode.hedera.com",
    explorerUrl: "https://hashscan.io/testnet",
  },
  MAINNET: {
    chainId: 295,
    chainHex: "0x127",
    chainName: "Hedera Mainnet",
    rpcUrl: "https://mainnet.hashio.io/api",
    mirrorNodeUrl: "https://mainnet-public.mirrornode.hedera.com",
    explorerUrl: "https://hashscan.io/mainnet",
  },
};

export function hashscanTxUrl(network: Network, txId: string): string {
  return `${HEDERA_CHAINS[network].explorerUrl}/transaction/${txId}`;
}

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

export const BOND_CURRENCY: Currency = "HBAR";

export const DEFAULT_PAYOUT_TOKEN: Currency = "HBAR";

export const DEFAULT_LIST_PAGE_SIZE = 12;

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
