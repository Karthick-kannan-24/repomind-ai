
import type { EvidenceValidationResult } from "./evidence-validator.js";

export type FindingVerificationStatus =
  | "verified"
  | "unverified"
  | "needs_review";

export interface FindingVerificationResult {
  status: FindingVerificationStatus;
  reason: string;
}

export function verifyFinding(
  evidenceValidation: EvidenceValidationResult,
): FindingVerificationResult {
  if (evidenceValidation.status !== "verified") {
    return {
      status: "unverified",
      reason:
        evidenceValidation.reason ??
        "Finding evidence could not be verified against repository source.",
    };
  }

  return {
    status: "needs_review",
    reason:
      "Source evidence exists, but the reported issue has not been independently confirmed.",
  };
}
