
import type { AgentResult } from "@/types/analysis-api";
import {
  CheckCircle2,
  XCircle,
  Bot,
  Clock,
  ShieldAlert,
  SkipForward,
} from "lucide-react";

interface AgentActivityProps {
  agents: AgentResult[];
}

export function AgentActivity({ agents }: AgentActivityProps) {
  const safeAgents = Array.isArray(agents) ? agents : [];

  if (safeAgents.length === 0) {
    return (
      <section className="rounded-2xl border border-[#2B2535] bg-[#15121B] p-6">
        <p className="text-sm text-[#A49BAF]">
          No agent execution details available.
        </p>
      </section>
    );
  }

  return (
    <section aria-label="Agent activity" className="space-y-3">
      {safeAgents.map((agent, index) => {
        const completed = agent.status === "completed";
        const skipped = agent.status === "skipped";

        const statusStyle = completed
          ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
          : skipped
            ? "border-[#554B63] bg-[#292330] text-[#A49BAF]"
            : "border-red-500/20 bg-red-500/10 text-red-400";

        return (
          <div
            key={`${agent.agent}-${index}`}
            className="rounded-xl border border-[#2B2535] bg-[#15121B] p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#403354] bg-[#211A2B]">
                  <Bot size={19} className="text-[#B9A2FF]" />
                </div>

                <div>
                  <h3 className="text-sm font-medium text-[#F4F1F8]">
                    {agent.agent}
                  </h3>
                  <p className="mt-1 text-xs text-[#80778F]">
                    {Array.isArray(agent.findings)
                      ? agent.findings.length
                      : 0}{" "}
                    findings identified
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium ${statusStyle}`}
                >
                  {completed ? (
                    <CheckCircle2 size={12} />
                  ) : skipped ? (
                    <SkipForward size={12} />
                  ) : (
                    <XCircle size={12} />
                  )}

                  {completed
                    ? "Completed"
                    : skipped
                      ? "Skipped"
                      : "Failed"}
                </span>

                {!skipped && (
                  <span className="flex items-center gap-1 text-[11px] text-[#80778F]">
                    <Clock size={12} />
                    {(agent.durationMs / 1000).toFixed(1)}s
                  </span>
                )}
              </div>
            </div>

            {agent.summary && (
              <p className="mt-4 text-sm leading-6 text-[#A49BAF]">
                {agent.summary}
              </p>
            )}

            {agent.skipReason && (
              <p className="mt-4 rounded-lg border border-[#554B63] bg-[#292330]/50 p-3 text-xs leading-5 text-[#A49BAF]">
                {agent.skipReason}
              </p>
            )}

            {agent.error && (
              <p className="mt-4 rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-xs leading-5 text-red-400">
                {agent.error}
              </p>
            )}

            {agent.recommendations &&
              agent.recommendations.length > 0 && (
                <div className="mt-4 border-t border-[#2B2535] pt-4">
                  <p className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-[#B9A2FF]">
                    <ShieldAlert size={12} />
                    Recommendations
                  </p>

                  <ul className="space-y-2">
                    {agent.recommendations.map((recommendation, i) => (
                      <li
                        key={i}
                        className="text-xs leading-5 text-[#A49BAF]"
                      >
                        • {recommendation}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
          </div>
        );
      })}
    </section>
  );
}
