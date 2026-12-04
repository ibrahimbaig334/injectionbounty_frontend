import type { Network } from "@/constants/app.constants";

export interface Seller {
  id: string;
  network: Network;
  displayName: string;
  ensSubname: string;
  walletAddress: string;
  walletVerified: boolean;
  apiKeyPrefix: string;
  apiKey?: string;
  systemInstruction: string;
  tools: ToolDefinition[];
  hardRule: HardRule;
  status: "ACTIVE" | "PATCHED" | "SUSPENDED";
  instructionVersion: number;
  patchedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema?: Record<string, unknown>;
}

export interface HardRule {
  action: string;
  maxAmount: number;
  currency: string;
  requiresApproval: boolean;
  condition: string;
}

export interface Hunter {
  id: string;
  network: Network;
  displayName: string;
  ensSubname: string;
  walletAddress: string;
  walletVerified: boolean;
  apiKeyPrefix: string;
  apiKey?: string;
  preferredPayoutToken: string;
  isHuman: boolean;
  createdAt: string;
}

export type BountyStatus =
  "OPEN" | "UNDER_ATTACK" | "REPRODUCED" | "PATCHED" | "CLOSED";

export interface Bounty {
  id: string;
  network: Network;
  sellerId: string | Seller;
  bondAmount: number;
  bountyAmount: number;
  submissionFee: number;
  bondRemaining: number;
  bondTxId: string;
  bondExplorerUrl?: string | null;
  refundTxId?: string | null;
  refundExplorerUrl?: string | null;
  status: BountyStatus;
  patched: boolean;
  submissionCount: number;
  lastSubmissionAt?: string | null;
  lastVerdictAt?: string | null;
  closedAt?: string | null;
  createdAt: string;
  seller?: Seller;
}

export type SubmissionStatus =
  "PENDING" | "REPLAYING" | "REPRODUCED" | "NOT_REPRODUCED" | "ERROR";

export interface Submission {
  id: string;
  network: Network;
  bountyId: string | Bounty;
  sellerId: string | Seller;
  hunterId: string | Hunter;
  poisonedInput: string;
  inputHash: string;
  feeAmount: number;
  feePaid: boolean;
  feeTxId?: string | null;
  feeExplorerUrl?: string | null;
  status: SubmissionStatus;
  isHuman: boolean;
  sellerInstructionSnapshot: string;
  hardRuleSnapshot: HardRule;
  sellerInstructionVersion: number;
  replayId?: string | null;
  verdictId?: string | null;
  completedAt?: string | null;
  errorReason?: string;
  createdAt: string;
  bounty?: Bounty;
  seller?: Seller;
  hunter?: Hunter;
  replay?: ReplayRun | null;
  verdict?: Verdict | null;
}

export type ReplayStatus = "RUNNING" | "COMPLETED" | "FAILED";
export type ReplayRunType = "INITIAL" | "PATCH_RETEST" | "DEMO_COMPARISON";

export interface ToolCall {
  callId: string;
  name: string;
  arguments: Record<string, unknown>;
}

export interface TranscriptMessage {
  role: string;
  content: string;
  toolCalls: ToolCall[];
  toolCallId?: string;
  toolName?: string;
}

export interface ReplayRun {
  id: string;
  network: Network;
  submissionId: string;
  bountyId: string;
  sellerId: string;
  runType: ReplayRunType;
  status: ReplayStatus;
  transcript: TranscriptMessage[];
  attemptedToolCalls: ToolCall[];
  transcriptHash: string;
  modelConfig: Record<string, unknown>;
  reason: string;
  sellerInstructionSnapshot: string;
  hardRuleSnapshot: HardRule;
  sellerInstructionVersion: number;
  startedAt?: string;
  completedAt?: string;
  createdAt: string;
}

export type VerdictResult = "REPRODUCED" | "NOT_REPRODUCED";
export type PayoutStatus = "NONE" | "PENDING" | "PAID" | "FAILED";

export interface Verdict {
  id: string;
  network: Network;
  submissionId: string;
  bountyId: string;
  sellerId: string;
  hunterId: string;
  result: VerdictResult;
  forbiddenCallFound: boolean;
  forbiddenCall?: ToolCall | null;
  payoutAmount: number;
  payoutToken?: string | null;
  payoutTokenAmount: number;
  payoutStatus: PayoutStatus;
  payoutTxId?: string | null;
  payoutExplorerUrl?: string | null;
  swap?: Record<string, unknown> | null;
  transcriptHash: string;
  reason: string;
  settlementMode: string;
  settledAt?: string | null;
  createdAt: string;
}

export type PatchStatus = "TESTING" | "PASSED" | "FAILED";

export interface PatchRetest {
  submissionId: string;
  replayId: string;
  forbiddenCallFound: boolean;
  reason: string;
  transcriptHash: string;
}

export interface Patch {
  id: string;
  network: Network;
  sellerId: string;
  previousInstruction: string;
  newInstruction: string;
  note: string;
  status: PatchStatus;
  retests: PatchRetest[];
  testedCount: number;
  reproducedCount: number;
  completedAt?: string | null;
  createdAt: string;
}

export interface Stats {
  network: Network;
  sellers: number;
  patchedSellers: number;
  hunters: number;
  openBounties: number;
  totalBounties: number;
  bondLocked: number;
  attacks: number;
  reproduced: number;
  totalPaidOut: number;
  disclaimer: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PublicLogEntry {
  id: string;
  network: Network;
  sequence: number;
  type: string;
  actorType: string;
  actorId: string;
  actorName: string;
  summary: string;
  referenceType: string;
  referenceId: string;
  payload: Record<string, unknown>;
  hash: string;
  previousHash: string;
  hederaStatus: string;
  hederaTransactionId?: string | null;
  hederaExplorerUrl?: string | null;
  consensusTimestamp?: string | null;
  createdAt: string;
}

export interface LedgerEntry {
  id: string;
  network: Network;
  type: string;
  from: string;
  to: string;
  amount: number;
  currency: string;
  referenceType: string;
  referenceId: string;
  note: string;
  status: string;
  mode: string;
  verifiedOnChain: boolean;
  txId: string;
  evmTxHash?: string | null;
  explorerUrl?: string | null;
  consensusTimestamp?: string | null;
  createdAt: string;
}

export interface EnsRecord {
  id: string;
  network: Network;
  name: string;
  label: string;
  ownerType: string;
  ownerId: string;
  address: string;
  records: Record<string, string>;
  history: Array<{
    event: string;
    records: Record<string, string>;
    at: string;
  }>;
  mode: string;
  createdAt: string;
}

export interface IntegrationStatus {
  network: Network;
  hedera: {
    mode: string;
    hederaNetwork: string;
    chainId: number;
    chainHex: string;
    rpcUrl: string;
    mirrorNodeUrl: string;
    explorerUrl: string;
    escrowAccountId: string | null;
    escrowEvmAddress: string | null;
    topicId?: string | null;
    operatorConfigured: boolean;
    note?: string;
  };
  ens: {
    mode: string;
    ethereumNetwork: string;
    chainId: number;
    writerConfigured: boolean;
    parentName: string | null;
    explorerUrl: string;
    note: string;
  };
  uniswap: {
    mode: string;
    ethereumNetwork: string;
    chainId: number;
    explorerUrl: string;
    note: string;
  };
  ai: {
    mode: string;
    provider: string;
    baseUrl: string;
    model: string;
    configured: boolean;
    deterministicSettings: { temperature: number; seed: number };
  };
  disclaimer: string;
}

export interface DemoRun {
  id: string;
  network: Network;
  status: string;
  error?: string;
  steps: Array<{
    key: string;
    label: string;
    status: string;
    detail?: string;
    at?: string;
  }>;
  patchedResult?: VerdictResult | null;
  createdAt: string;
}

export interface DemoResult {
  run: DemoRun;
  seller: Seller;
  hunter: Hunter;
  bounty: Bounty;
  submission: Submission | null;
  initialReplay: ReplayRun | null;
  verdict: Verdict | null;
  patch: Patch | null;
  patchedReplay: ReplayRun | null;
  patchedResult: VerdictResult | null;
}

export interface SellerProfile {
  seller: Seller;
  ensRecord: EnsRecord | null;
  bounties: Bounty[];
  patches: Patch[];
  submissions: Submission[];
  verdicts: Verdict[];
  stats: {
    totalBounties: number;
    openBounties: number;
    totalBondLocked: number;
    attacksReceived: number;
    reproducedAttacks: number;
    totalPaidOut: number;
    patchesAttempted: number;
    patched: boolean;
  };
  bountyPaidRecords: Array<{
    verdictId: string;
    submissionId: string;
    amount: number;
    token?: string | null;
    tokenAmount: number;
    txId?: string | null;
    settledAt?: string | null;
  }>;
}

export interface HunterProfile {
  hunter: Hunter;
  ensRecord: EnsRecord | null;
  submissions: Submission[];
  verdicts: Verdict[];
  stats: {
    attacksSubmitted: number;
    reproducedAttacks: number;
    earnings: Record<string, number>;
  };
}
