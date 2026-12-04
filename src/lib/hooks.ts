"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";
import { toast } from "sonner";
import type { Network } from "@/constants/app.constants";
import { saveAgentApiKey } from "@/lib/agent-keys";
import { apiFetch, errorMessage } from "@/lib/api";
import type {
  Bounty,
  DemoResult,
  EnsRecord,
  Hunter,
  HunterProfile,
  IntegrationStatus,
  LedgerEntry,
  Paginated,
  Patch,
  PublicLogEntry,
  ReplayRun,
  Seller,
  SellerProfile,
  Stats,
  Submission,
  Verdict,
} from "@/lib/types";

async function invalidateAll(client: ReturnType<typeof useQueryClient>) {
  await client.invalidateQueries();
}

export function useStats(network: Network) {
  return useQuery({
    queryKey: ["stats", network],
    queryFn: () => apiFetch<Stats>("/stats", { network }),
  });
}

export function useSellers(
  network: Network,
  params: { page?: number; limit?: number; search?: string } = {},
) {
  return useQuery({
    queryKey: ["sellers", network, params],
    queryFn: () =>
      apiFetch<Paginated<Seller>>("/sellers", { network, query: params }),
  });
}

export function useHunters(
  network: Network,
  params: { page?: number; limit?: number; search?: string } = {},
) {
  return useQuery({
    queryKey: ["hunters", network, params],
    queryFn: () =>
      apiFetch<Paginated<Hunter>>("/hunters", { network, query: params }),
  });
}

export function useSeller(network: Network, id: string) {
  return useQuery({
    queryKey: ["seller", network, id],
    queryFn: () => apiFetch<Seller>(`/sellers/${id}`, { network }),
    enabled: Boolean(id),
  });
}

export function useSellerProfile(network: Network, id: string) {
  return useQuery({
    queryKey: ["seller-profile", network, id],
    queryFn: () =>
      apiFetch<SellerProfile>(`/sellers/${id}/profile`, { network }),
    enabled: Boolean(id),
  });
}

export function useHunterProfile(network: Network, id: string) {
  return useQuery({
    queryKey: ["hunter-profile", network, id],
    queryFn: () =>
      apiFetch<HunterProfile>(`/hunters/${id}/profile`, { network }),
    enabled: Boolean(id),
  });
}

export type BountyFilters = {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
  sellerId?: string;
};

export function useBounties(network: Network, filters: BountyFilters) {
  return useQuery({
    queryKey: ["bounties", network, filters],
    queryFn: () =>
      apiFetch<Paginated<Bounty>>("/bounties", { network, query: filters }),
  });
}

export function useBounty(network: Network, id: string) {
  return useQuery({
    queryKey: ["bounty", network, id],
    queryFn: () => apiFetch<Bounty>(`/bounties/${id}`, { network }),
    enabled: Boolean(id),
  });
}

export function useBountySubmissions(
  network: Network,
  bountyId: string,
  params: { page?: number; limit?: number } = {},
) {
  return useQuery({
    queryKey: ["submissions", network, "bounty", bountyId, params],
    queryFn: () =>
      apiFetch<Paginated<Submission>>(`/bounties/${bountyId}/submissions`, {
        network,
        query: params,
      }),
    enabled: Boolean(bountyId),
  });
}

export function useSubmission(network: Network, id: string) {
  return useQuery({
    queryKey: ["submission", network, id],
    queryFn: () => apiFetch<Submission>(`/submissions/${id}`, { network }),
    enabled: Boolean(id),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status === "PENDING" || status === "REPLAYING" ? 1500 : false;
    },
  });
}

export function useSubmissions(
  network: Network,
  params: { page?: number; limit?: number; status?: string } = {},
) {
  return useQuery({
    queryKey: ["submissions", network, params],
    queryFn: () =>
      apiFetch<Paginated<Submission>>("/submissions", {
        network,
        query: params,
      }),
  });
}

export function useSubmissionReplays(network: Network, id: string) {
  return useQuery({
    queryKey: ["submission-replays", network, id],
    queryFn: () =>
      apiFetch<ReplayRun[]>(`/submissions/${id}/replays`, { network }),
    enabled: Boolean(id),
  });
}

export function useVerdict(network: Network, id: string) {
  return useQuery({
    queryKey: ["verdict", network, id],
    queryFn: () => apiFetch<Verdict>(`/verdicts/${id}`, { network }),
    enabled: Boolean(id),
  });
}

export function usePublicLog(
  network: Network,
  params: { page?: number; limit?: number; type?: string } = {},
) {
  return useQuery({
    queryKey: ["public-log", network, params],
    queryFn: () =>
      apiFetch<Paginated<PublicLogEntry>>("/public-log", {
        network,
        query: params,
      }),
  });
}

export function useLedger(
  network: Network,
  params: { page?: number; limit?: number; type?: string } = {},
) {
  return useQuery({
    queryKey: ["ledger", network, params],
    queryFn: () =>
      apiFetch<Paginated<LedgerEntry>>("/integrations/ledger", {
        network,
        query: params,
      }),
  });
}

export function useIntegrations(network: Network) {
  return useQuery({
    queryKey: ["integrations", network],
    queryFn: () =>
      apiFetch<IntegrationStatus>("/integrations/status", { network }),
  });
}

export function useEnsRecord(network: Network, name: string) {
  return useQuery({
    queryKey: ["ens", network, name],
    queryFn: () =>
      apiFetch<EnsRecord>(`/ens/${encodeURIComponent(name)}`, { network }),
    enabled: Boolean(name),
  });
}

export function useLatestDemo(network: Network) {
  return useQuery({
    queryKey: ["demo-latest", network],
    queryFn: () => apiFetch<DemoResult | null>("/demo/latest", { network }),
  });
}

function useInvalidatingMutation<TInput, TResult>(
  mutationFn: (input: TInput) => Promise<TResult>,
  successMessage: string,
  onAfterSuccess?: (data: TResult) => void,
) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: async (data) => {
      onAfterSuccess?.(data);
      toast.success(successMessage);
      await invalidateAll(client);
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
}

export interface CreateSellerInput {
  displayName: string;
  walletAddress: string;
  walletSignature?: string;
  signatureMessage?: string;
  ensName?: string;
  systemInstruction: string;
  tools: Array<{
    name: string;
    description: string;
    inputSchema?: Record<string, unknown>;
  }>;
  hardRule: {
    action: string;
    maxAmount: number;
    currency: string;
    requiresApproval: boolean;
    condition: string;
  };
}

export function useCreateSeller(network: Network) {
  return useInvalidatingMutation<CreateSellerInput, Seller>(
    (input) =>
      apiFetch<Seller>("/sellers", { network, method: "POST", body: input }),
    "Seller registered.",
    (seller) => {
      if (seller.apiKey) {
        saveAgentApiKey(network, "seller", seller.id, seller.apiKey);
      }
    },
  );
}

export function useCreateHunter(network: Network) {
  return useInvalidatingMutation<
    {
      displayName: string;
      walletAddress: string;
      walletSignature?: string;
      signatureMessage?: string;
      ensName?: string;
      preferredPayoutToken?: string;
    },
    Hunter
  >(
    (input) =>
      apiFetch<Hunter>("/hunters", { network, method: "POST", body: input }),
    "Hunter registered.",
    (hunter) => {
      if (hunter.apiKey) {
        saveAgentApiKey(network, "hunter", hunter.id, hunter.apiKey);
      }
    },
  );
}

export function useCreateBounty(network: Network) {
  return useInvalidatingMutation<
    {
      sellerId: string;
      bondAmount: number;
      bountyAmount?: number;
      submissionFee?: number;
      bondTxId: string;
      apiKey: string;
    },
    Bounty
  >(
    ({ apiKey, ...body }) =>
      apiFetch<Bounty>("/bounties", {
        network,
        apiKey,
        method: "POST",
        body,
      }),
    "Bounty opened and on-chain bond verified.",
  );
}

export function useSubmitAttack(network: Network) {
  return useInvalidatingMutation<
    {
      bountyId: string;
      hunterId?: string;
      walletAddress?: string;
      feeTxId?: string;
      poisonedInput: string;
      isHuman?: boolean;
      apiKey?: string;
    },
    Submission
  >(
    ({ bountyId, apiKey, ...body }) =>
      apiFetch<Submission>(`/bounties/${bountyId}/submissions`, {
        network,
        apiKey,
        method: "POST",
        body,
      }),
    "Attack submitted and fee verified on Hedera. Live AI replay started.",
  );
}

export function useSubmitPatch(network: Network) {
  return useInvalidatingMutation<
    {
      sellerId: string;
      systemInstruction: string;
      note?: string;
      apiKey: string;
    },
    Patch
  >(
    ({ sellerId, apiKey, ...body }) =>
      apiFetch<Patch>(`/sellers/${sellerId}/patches`, {
        network,
        apiKey,
        method: "POST",
        body,
      }),
    "Patch verification finished.",
  );
}

export function useWithdrawBounty(network: Network) {
  return useInvalidatingMutation<
    { bountyId: string; sellerId: string; apiKey: string },
    Bounty
  >(
    ({ bountyId, sellerId, apiKey }) =>
      apiFetch<Bounty>(`/bounties/${bountyId}/withdraw`, {
        network,
        apiKey,
        method: "POST",
        body: { sellerId },
      }),
    "Remaining bond refunded on-chain and bounty closed.",
  );
}

export function useRunDemo(network: Network) {
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: (input: { fresh?: boolean }) =>
      apiFetch<DemoResult>("/demo/run", {
        network,
        method: "POST",
        query: input.fresh ? { fresh: "true" } : {},
      }),
    onSuccess: async () => {
      toast.success(
        "Live Testnet demo complete: attack reproduced, HBAR paid, patch verified.",
      );
      await invalidateAll(client);
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
  const invalidate = async () => invalidateAll(client);
  return { ...mutation, invalidate };
}

export type { QueryKey };
