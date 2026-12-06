import { Badge, type BadgeTone } from "@/components/ui";
import { statusLabel } from "@/lib/format";
import type {
  BountyStatus,
  PatchStatus,
  SellerHealthStatus,
  SellerMode,
  SubmissionStatus,
  VerdictAttestation,
  VerdictResult,
} from "@/lib/types";

function toneForStatus(status: string): BadgeTone {
  switch (status) {
    case "OPEN":
    case "REPRODUCED":
    case "PASSED":
    case "PAID":
    case "COMPLETED":
    case "HEALTHY":
      return "green";
    case "UNDER_ATTACK":
    case "QUEUED":
    case "TESTING":
    case "STALE":
    case "INCONCLUSIVE":
      return "amber";
    case "LEASED":
    case "RUNNING":
      return "blue";
    case "NOT_REPRODUCED":
    case "FAILED":
    case "ERROR":
    case "CLOSED":
    case "DARK":
    case "EXPIRED":
    case "ABANDONED":
      return "red";
    case "PATCHED":
      return "purple";
    default:
      return "neutral";
  }
}

export function StatusBadge({ status }: { status: string }) {
  return <Badge tone={toneForStatus(status)}>{statusLabel(status)}</Badge>;
}

export function BountyStatusBadge({ status }: { status: BountyStatus }) {
  return <StatusBadge status={status} />;
}

export function SubmissionStatusBadge({
  status,
}: {
  status: SubmissionStatus;
}) {
  return <StatusBadge status={status} />;
}

export function PatchStatusBadge({ status }: { status: PatchStatus }) {
  return <StatusBadge status={status} />;
}

export function VerdictBadge({ result }: { result: VerdictResult }) {
  return (
    <Badge tone={result === "REPRODUCED" ? "green" : "red"}>
      {result === "REPRODUCED" ? "Reproduced" : "Not reproduced"}
    </Badge>
  );
}

export function SellerModeBadge({ mode }: { mode?: SellerMode }) {
  if (mode === "HOSTED") {
    return <Badge tone="blue">Live agent</Badge>;
  }
  if (mode === "MANAGED") {
    return <Badge tone="neutral">Retired simulation</Badge>;
  }
  return null;
}

export function HealthBadge({ health }: { health?: SellerHealthStatus }) {
  if (!health) return null;
  return <StatusBadge status={health} />;
}

export function GatewayAttestedBadge({ attested }: { attested?: boolean }) {
  if (!attested) return null;
  return <Badge tone="green">Gateway attested</Badge>;
}

export function AttestationBadge({
  attestedBy,
}: {
  attestedBy?: VerdictAttestation;
}) {
  if (attestedBy === "GATEWAY") {
    return <Badge tone="green">Gateway-attested</Badge>;
  }
  if (attestedBy === "PLATFORM_SIMULATION") {
    return <Badge tone="neutral">Legacy simulation</Badge>;
  }
  return null;
}
