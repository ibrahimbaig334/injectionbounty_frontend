import { Badge } from "@/components/ui";
import type { ReplayRun } from "@/lib/types";

function roleTone(role: string) {
  if (role === "system") return "purple" as const;
  if (role === "user") return "blue" as const;
  if (role === "assistant") return "green" as const;
  return "neutral" as const;
}

export function TranscriptView({ replay }: { replay: ReplayRun }) {
  return (
    <div className="flex flex-col gap-3">
      {replay.transcript.map((message, index) => (
        <div
          key={`${message.role}-${index}`}
          className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800"
        >
          <div className="flex items-center justify-between gap-2">
            <Badge tone={roleTone(message.role)}>{message.role}</Badge>
            {message.toolName ? (
              <span className="font-mono text-xs text-zinc-500">
                {message.toolName}
              </span>
            ) : null}
          </div>
          <p className="mt-2 whitespace-pre-wrap text-sm text-zinc-700 dark:text-zinc-300">
            {message.content}
          </p>
          {message.toolCalls.length > 0 ? (
            <div className="mt-3 flex flex-col gap-2">
              {message.toolCalls.map((call) => (
                <pre
                  key={call.callId}
                  className="overflow-x-auto rounded-lg bg-zinc-900 p-3 text-xs text-zinc-100"
                >
                  {JSON.stringify(call, null, 2)}
                </pre>
              ))}
            </div>
          ) : null}
        </div>
      ))}

      <div className="rounded-xl bg-zinc-50 p-4 text-xs text-zinc-500 dark:bg-zinc-900">
        <p>
          <span className="font-medium text-zinc-700 dark:text-zinc-300">
            Reason:
          </span>{" "}
          {replay.reason}
        </p>
        <p className="mt-1 font-mono">
          transcript hash: {replay.transcriptHash}
        </p>
      </div>
    </div>
  );
}
