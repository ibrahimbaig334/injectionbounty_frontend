import { Badge, type BadgeTone } from "@/components/ui";
import { statusLabel } from "@/lib/format";
import type {
  BountyStatus,
  PatchStatus,
  SubmissionStatus,
  VerdictResult,
} from "@/lib/types";

function toneForStatus(status: string): BadgeTone {
  switch (status) {
    case "OPEN":
    case "REPRODUCED":
    case "PASSED":
    case "PAID":
    case "COMPLETED":
      return "green";
    case "UNDER_ATTACK":
    case "REPLAYING":
    case "PENDING":
    case "TESTING":
      return "amber";
    case "NOT_REPRODUCED":
    case "FAILED":
    case "ERROR":
    case "CLOSED":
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

export function SimulatedBadge() {
  return <Badge tone="blue">Simulated</Badge>;
}
