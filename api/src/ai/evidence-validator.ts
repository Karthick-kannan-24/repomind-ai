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
  startLine?: number;
  endLine?: number;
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

function normalizeCodeWithLineNumbers(code: string): {
  normalized: string;
  lineNumbers: number[];
} {
  let normalized = "";
  let line = 1;
  let pendingWhitespace = false;
  let pendingWhitespaceLine = 1;

  const lineNumbers: number[] = [];

  for (const char of code) {
    if (/\s/.test(char)) {
      if (!pendingWhitespace) {
        pendingWhitespace = true;
        pendingWhitespaceLine = line;
      }

      if (char === "\n") {
        line++;
      }

      continue;
    }

    if (pendingWhitespace && normalized.length > 0) {
      normalized += " ";
      lineNumbers.push(pendingWhitespaceLine);
    }

    normalized += char;

    for (let index = 0; index < char.length; index++) {
      lineNumbers.push(line);
    }

    pendingWhitespace = false;
  }

  return { normalized, lineNumbers };
}

export function validateFindingEvidence(
  finding: Finding,
  files: RepositoryFile[],
): EvidenceValidationResult {
  const targetPath = normalizePath(finding.filePath);
  const normalizedEvidence = normalizeCode(finding.evidence);

  if (!normalizedEvidence) {
    return {
      status: "evidence_not_found",
      reason: "Finding evidence is empty or contains only whitespace.",
    };
  }

  const file = files.find(
    (candidate) => normalizePath(candidate.path) === targetPath,
  );

  if (!file) {
    return {
      status: "file_not_found",
      reason: `File not found in scanned repository: ${finding.filePath}`,
    };
  }

  const normalizedSource = normalizeCodeWithLineNumbers(file.content);

  const evidenceIndex = normalizedSource.normalized.indexOf(normalizedEvidence);

  if (evidenceIndex === -1) {
    return {
      status: "evidence_not_found",
      reason: "Finding evidence does not match the source file.",
    };
  }

  const startLine = normalizedSource.lineNumbers[evidenceIndex];
  const endLine =
    normalizedSource.lineNumbers[evidenceIndex + normalizedEvidence.length - 1];

  if (startLine === undefined || endLine === undefined) {
    return {
      status: "evidence_not_found",
      reason: "Unable to determine source line numbers for the evidence.",
    };
  }

  return {
    status: "verified",
    startLine,
    endLine,
  };
}
