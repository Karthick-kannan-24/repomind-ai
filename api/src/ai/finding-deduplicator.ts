
import type { AgentResponse } from "./ai.schemas.js";
import type { EvidenceValidationResult } from "./evidence-validator.js";
import type { FindingVerificationResult } from "./finding-verifier.js";
import type { ConfidenceAssessment } from "./confidence-assessor.js";

type Finding = AgentResponse["findings"][number];

export interface DeduplicatedFinding extends Finding {
  detectedBy: string[];
  evidenceValidation?: EvidenceValidationResult;
  findingVerification?: FindingVerificationResult;
  confidenceAssessment?: ConfidenceAssessment;
}

const severityRank: Record<Finding["severity"], number> = {
  critical: 5,
  high: 4,
  medium: 3,
  low: 2,
  info: 1,
};

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/[`"'`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function classifyIssue(finding: Finding): string {
  const text = normalize(
    `${finding.title} ${finding.category} ${finding.explanation}`,
  );

  if (/sql injection|sql.*concatenat|unsafe sql|query.*concatenat/.test(text)) {
    return "sql-injection";
  }

  if (/xss|cross.site scripting|unsafe html|dangerouslysetinnerhtml/.test(text)) {
    return "xss";
  }

  if (/authentication|authorization|access control|privilege escalation/.test(text)) {
    return "access-control";
  }

  if (/input validation|unvalidated input|invalid input/.test(text)) {
    return "input-validation";
  }

  if (/sequential.*(request|fetch)|fetch.*loop|http.*loop|network.*loop/.test(text)) {
    return "sequential-http";
  }

  if (/code duplication|duplicated logic|duplicate.*code/.test(text)) {
    return "code-duplication";
  }

  if (/unhandled.*(error|exception)|missing.*error handling|swallowed error/.test(text)) {
    return "error-handling";
  }

  if (/hardcoded.*(url|endpoint|port|config)/.test(text)) {
    return "hardcoded-config";
  }

  return "generic";
}

function getFingerprint(finding: Finding): string {
  const file = normalize(finding.filePath);
  const issue = classifyIssue(finding);
  const evidence = normalize(finding.evidence);

  // Evidence is included to avoid merging separate issues
  // of the same category in the same file.
  return [file, issue, evidence].join("|");
}

function mergeFinding(
  existing: DeduplicatedFinding,
  incoming: Finding,
  agentName: string,
): void {
  const incomingIsMoreSevere =
    severityRank[incoming.severity] > severityRank[existing.severity];

  const incomingHasHigherConfidence =
    incoming.confidence > existing.confidence;

  // Keep the complete finding from the stronger candidate.
  // This prevents title/evidence/remediation mismatches.
  if (incomingIsMoreSevere || incomingHasHigherConfidence) {
    const currentSeverity = existing.severity;
    const currentConfidence = existing.confidence;

    Object.assign(existing, incoming);

    // Preserve the highest severity and confidence.
    if (!incomingIsMoreSevere) {
      existing.severity = currentSeverity;
    }

    existing.confidence = Math.max(
      currentConfidence,
      incoming.confidence,
    );
  }

  if (!existing.detectedBy.includes(agentName)) {
    existing.detectedBy.push(agentName);
  }
}

export function deduplicateFindings(
  agents: { agent: string; findings: Finding[] }[],
): DeduplicatedFinding[] {
  const findingMap = new Map<string, DeduplicatedFinding>();

  for (const agent of agents) {
    for (const finding of agent.findings) {
      const fingerprint = getFingerprint(finding);
      const existing = findingMap.get(fingerprint);

      if (!existing) {
        findingMap.set(fingerprint, {
          ...finding,
          detectedBy: [agent.agent],
        });

        continue;
      }

      mergeFinding(existing, finding, agent.agent);
    }
  }

  return Array.from(findingMap.values()).sort(
    (a, b) => severityRank[b.severity] - severityRank[a.severity],
  );
}