
import type { AgentResponse } from "./ai.schemas.js";
import type { EvidenceValidationResult } from "./evidence-validator.js";

type Finding = AgentResponse["findings"][number];

export type ConfidenceAssessmentStatus =
  | "supported"
  | "uncertain"
  | "unsupported";

export interface ConfidenceAssessment {
  originalConfidence: number;
  evidenceMatch: boolean;
  status: ConfidenceAssessmentStatus;
  reasons: string[];
}

export function assessFindingConfidence(
  finding: Finding,
  evidenceValidation: EvidenceValidationResult,
): ConfidenceAssessment {
  const evidenceMatch = evidenceValidation.status === "verified";
  const reasons: string[] = [];

  if (!evidenceMatch) {
    reasons.push(
      evidenceValidation.reason ??
        "Finding evidence could not be matched against repository source.",
    );
  }

  if (finding.confidence < 0.5) {
    reasons.push("AI confidence is below the minimum reporting threshold.");
  }

  if (finding.confidence >= 0.5 && finding.confidence < 0.75) {
    reasons.push(
      "AI confidence indicates meaningful uncertainty.",
    );
  }

  if (!evidenceMatch || finding.confidence < 0.5) {
    return {
      originalConfidence: finding.confidence,
      evidenceMatch,
      status: "unsupported",
      reasons,
    };
  }

  if (finding.confidence < 0.75) {
    return {
      originalConfidence: finding.confidence,
      evidenceMatch,
      status: "uncertain",
      reasons,
    };
  }

  return {
    originalConfidence: finding.confidence,
    evidenceMatch,
    status: "supported",
    reasons: [
      "Source evidence matches the repository and AI confidence is at least 0.75.",
    ],
  };
}
