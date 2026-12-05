import type { AnalysisFinding } from "@/types/analysis-api";
import { SeverityBadge } from "./severity-badge";
import { FileCode2, ChevronDown } from "lucide-react";

interface FindingsListProps {
  findings: AnalysisFinding[];
}

function getVerificationLabel(status?: string) {
  switch (status) {
    case "verified":
      return {
        label: "Evidence validated",
        className: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
      };
    case "unverified":
      return {
        label: "Unverified",
        className: "border-rose-500/30 bg-rose-500/10 text-rose-400",
      };
    case "needs_review":
      return {
        label: "Needs review",
        className: "border-amber-500/30 bg-amber-500/10 text-amber-400",
      };
    default:
      return {
        label: "Not evaluated",
        className: "border-[#403354] bg-[#241C30] text-[#A49BAF]",
      };
  }
}

function getConfidenceAssessmentLabel(status?: string) {
  switch (status) {
    case "supported":
      return {
        label: "Evidence matched",
        className: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
      };
    case "uncertain":
      return {
        label: "Uncertain",
        className: "border-amber-500/30 bg-amber-500/10 text-amber-400",
      };
    case "unsupported":
      return {
        label: "Unsupported",
        className: "border-rose-500/30 bg-rose-500/10 text-rose-400",
      };
    default:
      return {
        label: "Not assessed",
        className: "border-[#403354] bg-[#241C30] text-[#A49BAF]",
      };
  }
}

function formatConfidence(confidence: number) {
  if (!Number.isFinite(confidence)) {
    return "N/A";
  }

  const percentage = Math.min(100, Math.max(0, confidence * 100));

  return `${Math.round(percentage)}%`;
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
      {safeFindings.map((finding, index) => {
        const verification = getVerificationLabel(
          finding.findingVerification?.status,
        );

        const confidenceAssessment = getConfidenceAssessmentLabel(
          finding.confidenceAssessment?.status,
        );

        return (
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

                  {finding.evidenceValidation?.startLine !== undefined &&
                    finding.evidenceValidation?.endLine !== undefined && (
                      <p className="mt-1 text-[11px] text-[#A78BFA]">
                        Lines {finding.evidenceValidation.startLine}
                        {finding.evidenceValidation.startLine !==
                        finding.evidenceValidation.endLine
                          ? `–${finding.evidenceValidation.endLine}`
                          : ""}
                      </p>
                    )}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-3 pl-7 sm:pl-0">
                <SeverityBadge severity={finding.severity} />

                <span
                  className={`rounded-md border px-2 py-1 text-[10px] font-medium ${verification.className}`}
                >
                  {verification.label}
                </span>

                <span
                  className={`rounded-md border px-2 py-1 text-[10px] font-medium ${confidenceAssessment.className}`}
                >
                  {confidenceAssessment.label}
                </span>

                <span className="text-[11px] text-[#80778F]">
                  {formatConfidence(finding.confidence)} confidence
                </span>

                <ChevronDown
                  size={16}
                  className="text-[#80778F] transition-transform group-open:rotate-180"
                />
              </div>
            </summary>

            <div className="space-y-4 border-t border-[#2B2535] px-5 py-5">
              {finding.findingVerification?.reason && (
                <div className="rounded-lg border border-[#403354] bg-[#241C30] p-3">
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[#B9A2FF]">
                    Verification details
                  </p>
                  <p className="text-xs leading-5 text-[#C5B8D8]">
                    {finding.findingVerification.reason}
                  </p>
                </div>
              )}

              {finding.confidenceAssessment && (
                <div className="rounded-lg border border-[#403354] bg-[#241C30] p-3">
                  <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[#B9A2FF]">
                    Confidence assessment
                  </p>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-[#C5B8D8]">
                      Original AI confidence:{" "}
                      {formatConfidence(
                        finding.confidenceAssessment.originalConfidence,
                      )}
                    </span>

                    <span className="text-[#80778F]">•</span>

                    <span className="text-[#C5B8D8]">
                      Evidence match:{" "}
                      {finding.confidenceAssessment.evidenceMatch
                        ? "Matched"
                        : "Not matched"}
                    </span>
                  </div>

                  {(finding.confidenceAssessment.reasons ?? []).length > 0 && (
                    <ul className="mt-3 list-disc space-y-1 pl-4 text-xs leading-5 text-[#A49BAF]">
                      {(finding.confidenceAssessment.reasons ?? []).map(
                        (reason, index) => (
                          <li key={index}>{reason}</li>
                        ),
                      )}
                    </ul>
                  )}
                </div>
              )}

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
        );
      })}
    </section>
  );
}
