
import type { AgentResponse } from "./ai.schemas.js";

type Finding = AgentResponse["findings"][number];

export interface RepositoryFile {
  path: string;
  content: string;
}

export type EvidenceValidationStatus =
  | "verified"
  | "file_not_found"
  | "evidence_not_found";

export interface EvidenceValidationResult {
  status: EvidenceValidationStatus;
  reason?: string;
}

function normalizePath(path: string): string {
  return path
    .replace(/\\/g, "/")
    .replace(/^\.\/+/, "")
    .replace(/\/+/g, "/");
}

function normalizeCode(code: string): string {
  return code.replace(/\s+/g, " ").trim();
}

export function validateFindingEvidence(
  finding: Finding,
  files: RepositoryFile[],
): EvidenceValidationResult {
  const targetPath = normalizePath(finding.filePath);

  const file = files.find(
    (candidate) => normalizePath(candidate.path) === targetPath,
  );

  if (!file) {
    return {
      status: "file_not_found",
      reason: `File not found in scanned repository: ${finding.filePath}`,
    };
  }

  const normalizedEvidence = normalizeCode(finding.evidence);
  const normalizedContent = normalizeCode(file.content);

  if (!normalizedContent.includes(normalizedEvidence)) {
    return {
      status: "evidence_not_found",
      reason: "Finding evidence does not match the source file.",
    };
  }

  return { status: "verified" };
}
