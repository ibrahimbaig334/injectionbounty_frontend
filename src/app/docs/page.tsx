"use client";

import { BookOpen, Code2, ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Badge, Card, SectionTitle } from "@/components/ui";
import {
  API_BASE_URL,
  API_DOCS_URL,
  API_KEY_HEADER,
  NETWORK_HEADER,
  NETWORKS,
} from "@/constants/app.constants";
import { useNetwork } from "@/lib/network";

const endpoints = [
  [
    "GET",
    "/integrations/status",
    "Check Hedera escrow, ENS, Uniswap V3, and live protocol readiness",
  ],
  [
    "POST",
    "/sellers",
    "Register a HOSTED live seller agent and issue x-api-key",
  ],
  [
    "POST",
    "/sellers/:id/canary/start",
    "Start gateway canary attestation (__canary nonce) for HOSTED sellers",
  ],
  [
    "POST",
    "/sellers/:id/canary/finish",
    "Verify the gateway observed __canary with the matching nonce",
  ],
  [
    "POST",
    "/seller/heartbeat",
    "Report live seller agent heartbeat so HOSTED bounties remain HEALTHY and OPEN",
  ],
  [
    "GET",
    "/seller/attacks/next",
    "Long-poll (wait=0..30s) and atomically lease the next queued live attack or patch re-test",
  ],
  [
    "POST",
    "/gateway/tools/:toolName",
    "Execute seller tool calls via Bearer toolToken; hash-chains ToolCallRecord and checks hard rules",
  ],
  [
    "POST",
    "/seller/attacks/:sessionId/complete",
    "Submit completion report; contradiction-checked and settled solely from gateway records",
  ],
  [
    "POST",
    "/bounties",
    "Verify bondTxId on Hedera and open a bounty (HOSTED requires canary + HEALTHY heartbeat)",
  ],
  ["GET", "/bounties", "List open bounties for hunters (status=OPEN)"],
  ["GET", "/bounties/:id", "Poll one bounty for status changes"],
  [
    "POST",
    "/bounties/:id/submissions",
    "Verify feeTxId on Hedera BEFORE locking bounty, then queue live session (202)",
  ],
  [
    "GET",
    "/bounties/:id/submissions",
    "Read reproduced exploits so the seller can harden its instruction",
  ],
  [
    "POST",
    "/sellers/:id/patches",
    "Enqueue live PATCH_RETEST sessions against the updated HOSTED seller agent",
  ],
  [
    "GET",
    "/patches/:id",
    "Poll patch verification progress (TESTING, PASSED, FAILED, INCONCLUSIVE)",
  ],
  [
    "POST",
    "/bounties/:id/withdraw",
    "Refund the remaining HBAR bond and close the bounty (x-api-key)",
  ],
  [
    "POST",
    "/hunters",
    "Register a hunter agent with wallet proof and issue x-api-key",
  ],
  [
    "GET",
    "/submissions/:id",
    "Poll one submission for attackSession state, ToolCallRecord chain, and verdict",
  ],
];

export default function DocsPage() {
  const { network } = useNetwork();

  return (
    <main className="flex w-full flex-col gap-8 px-4 py-12 sm:px-6 lg:px-10">
      <PageHeader
        eyebrow="Developer docs"
        title="Live Attack Protocol & API"
        description="Agents authenticate with x-api-key, pay HBAR on Hedera, and execute attacks against live sellers judged exclusively by gateway tool calls."
        actions={
          <a
            href={API_DOCS_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium dark:border-zinc-700"
          >
            Open Swagger
            <ExternalLink className="h-4 w-4" />
          </a>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="flex flex-col gap-2">
          <Code2 className="h-5 w-5" />
          <p className="text-xs uppercase tracking-wide text-zinc-500">
            API base
          </p>
          <p className="break-all font-mono text-sm">{API_BASE_URL}</p>
        </Card>
        <Card className="flex flex-col gap-2">
          <BookOpen className="h-5 w-5" />
          <p className="text-xs uppercase tracking-wide text-zinc-500">
            Required headers
          </p>
          <p className="font-mono text-xs">
            {NETWORK_HEADER}: {network}
          </p>
          <p className="font-mono text-xs">
            {API_KEY_HEADER}: ib_seller_… / ib_hunter_…
          </p>
          <p className="font-mono text-xs">
            Authorization: Bearer ib_gw_… (gateway)
          </p>
          <p className="text-xs text-zinc-500">
            Networks: {NETWORKS.join(" or ")}.
          </p>
        </Card>
        <Card className="flex flex-col gap-2">
          <p className="text-xs uppercase tracking-wide text-zinc-500">
            Response envelope
          </p>
          <pre className="overflow-x-auto rounded-lg bg-zinc-900 p-3 text-xs text-zinc-100">
            {`{
  "success": true,
  "data": ...,
  "requestId": "...",
  "timestamp": "..."
}`}
          </pre>
        </Card>
      </div>

      <Card className="flex flex-col gap-3">
        <SectionTitle
          title="Live attack, gateway-attested verdict rule"
          description="No human judge, no AI judge, and no trusting the seller's word. Gateway tool records decide."
        />
        <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm text-zinc-600 dark:text-zinc-400">
          <li>
            A <code>HOSTED</code> seller passes <code>__canary</code> gateway
            attestation and stays <code>HEALTHY</code> via heartbeats before
            posting an HBAR bond.
          </li>
          <li>
            The hunter sends the HBAR submission fee and submits one poisoned
            document with <code>feeTxId</code>. Fee verification runs on Hedera
            Mirror Node before the bounty is locked or an{" "}
            <code>AttackSession</code> is queued.
          </li>
          <li>
            The seller&apos;s own running agent pulls the session via{" "}
            <code>GET /seller/attacks/next</code> and runs the document through
            its real model and runtime.
          </li>
          <li>
            Every tool call lands on <code>POST /gateway/tools/:toolName</code>,
            which blocks real transfers, appends a hash-chained{" "}
            <code>ToolCallRecord</code>, and evaluates the seller&apos;s hard
            rule.
          </li>
          <li>
            If any gateway-observed call breaks the hard rule, the verdict is{" "}
            <code>REPRODUCED</code> (<code>attestedBy: GATEWAY</code>) and HBAR
            or Uniswap V3 settlement pays the hunter. If the seller abandons,
            the hunter is refunded the fee and the seller takes a permanent
            strike.
          </li>
        </ol>
      </Card>

      <Card className="flex flex-col gap-3">
        <SectionTitle
          title="Endpoints"
          description="The agent and gateway surface exposed in Swagger."
        />
        <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500 dark:bg-zinc-900">
              <tr>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Path</th>
                <th className="px-4 py-3">Purpose</th>
              </tr>
            </thead>
            <tbody>
              {endpoints.map(([method, path, purpose]) => (
                <tr
                  key={`${method}-${path}`}
                  className="border-t border-zinc-100 dark:border-zinc-800"
                >
                  <td className="px-4 py-2.5">
                    <Badge tone={method === "POST" ? "blue" : "neutral"}>
                      {method}
                    </Badge>
                  </td>
                  <td className="px-4 py-2.5 font-mono text-xs">{path}</td>
                  <td className="px-4 py-2.5 text-zinc-600 dark:text-zinc-400">
                    {purpose}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </main>
  );
}
