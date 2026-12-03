import type { AnalysisFinding } from "@/types/analysis-api";
import { SeverityBadge } from "./severity-badge";
import { FileCode2, ChevronDown } from "lucide-react";

interface FindingsListProps {
  findings: AnalysisFinding[];
}

export function FindingsList({ findings }: FindingsListProps) {
  const safeFindings = Array.isArray(findings) ? findings : [];

  if (safeFindings.length === 0) {
    return (
      <section className="rounded-2xl border border-[#2B2535] bg-[#15121B] p-8 text-center">
        <p className="text-sm text-[#A49BAF]">
          No findings were reported for this analysis.
        </p>
      </section>
    );
  }

  return (
    <section aria-label="Findings" className="space-y-3">
      {safeFindings.map((finding, index) => (
        <details
          key={`${finding.filePath}-${finding.title}-${index}`}
          className="group overflow-hidden rounded-xl border border-[#2B2535] bg-[#15121B]"
        >
          <summary className="flex cursor-pointer list-none flex-col gap-3 p-4 transition hover:bg-[#1B1722] sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <FileCode2
                size={17}
                className="mt-0.5 shrink-0 text-[#A78BFA]"
              />

              <div className="min-w-0">
                <h3 className="text-sm font-medium text-[#F4F1F8]">
                  {finding.title}
                </h3>

                <p className="mt-1 truncate text-xs text-[#80778F]">
                  {finding.filePath}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3 pl-7 sm:pl-0">
              <SeverityBadge severity={finding.severity} />

              <span className="text-[11px] text-[#80778F]">
                {finding.confidence}% confidence
              </span>

              <ChevronDown
                size={16}
                className="text-[#80778F] transition-transform group-open:rotate-180"
              />
            </div>
          </summary>

          <div className="space-y-4 border-t border-[#2B2535] px-5 py-5">
            <div>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[#A78BFA]">
                Explanation
              </p>
              <p className="whitespace-pre-wrap text-sm leading-6 text-[#B9B0C5]">
                {finding.explanation}
              </p>
            </div>

            <div>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[#A78BFA]">
                Evidence
              </p>
              <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-lg border border-[#2B2535] bg-[#0B0910] p-4 text-xs leading-5 text-[#C5B8D8]">
                {finding.evidence}
              </pre>
            </div>

            <div>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                Recommended remediation
              </p>
              <p className="whitespace-pre-wrap text-sm leading-6 text-[#B9B0C5]">
                {finding.remediation}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-[#241C30] px-2 py-1 text-[10px] text-[#B9A2FF]">
                {finding.category}
              </span>

              {(finding.detectedBy ?? []).map((agent) => (
                <span
                  key={agent}
                  className="rounded-md border border-[#403354] px-2 py-1 text-[10px] text-[#A49BAF]"
                >
                  {agent}
                </span>
              ))}
            </div>
          </div>
        </details>
      ))}
    </section>
  );
}