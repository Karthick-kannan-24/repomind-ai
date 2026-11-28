import type { AgentResponse } from "./ai.schemas.js";

type Finding = AgentResponse["findings"][number];

export interface DeduplicatedFinding extends Finding {
  detectedBy: string[];
}

const severityRank: Record<Finding["severity"], number> = {
  critical: 5,
  high: 4,
  medium: 3,
  low: 2,
  info: 1,
};

function normalize(value: string): string {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

// Identify the underlying issue, not just the wording.
function classifyIssue(finding: Finding): string {
  const text = normalize(
    `${finding.title} ${finding.category} ${finding.explanation} ${finding.evidence}`,
  );

  if (/sql injection|sql.*concatenat|unsafe sql|raw sql|query.*concatenat/.test(text)) {
    return "sql-injection";
  }

  if (/input validation|type mismatch|unsafe type cast|query parameter|req\.query|parameter.*valid/.test(text)) {
    return "input-validation";
  }

  if (/sequential.*(request|fetch)|fetch.*loop|http.*loop|network.*loop|await.*loop/.test(text)) {
    return "sequential-http";
  }

  if (/code duplication|duplicated logic|duplicate.*fetch|duplicate.*code/.test(text)) {
    return "code-duplication";
  }

  if (/missing.*error handling|error handling|response validation|response\.ok|http.*error/.test(text)) {
    return "http-error-handling";
  }

  if (/missing import|not imported|unresolved import|undeclared.*depend/.test(text)) {
    return "missing-import";
  }

  if (/hardcoded.*(url|endpoint|port|config)|hardcoded external|external endpoint.*hardcoded/.test(text)) {
    return "hardcoded-config";
  }

  return "generic";
}

function getFingerprint(finding: Finding): string {
  const file = normalize(finding.filePath);
  const issue = classifyIssue(finding);

  // Group related findings by file and issue type.
  if (issue !== "generic") {
    return `${file}|${issue}`;
  }

  // Unknown issue types use strict matching to avoid false merges.
  return [
    file,
    normalize(finding.title),
    normalize(finding.evidence),
  ].join("|");
}

export function deduplicateFindings(
  agents: { agent: string; findings: Finding[] }[],
): DeduplicatedFinding[] {
  const findingMap = new Map<string, DeduplicatedFinding>();

  for (const agent of agents) {
    for (const finding of agent.findings) {
      const fingerprint = getFingerprint(finding);
      const existing = findingMap.get(fingerprint);

      // New finding
      if (!existing) {
        findingMap.set(fingerprint, {
          ...finding,
          detectedBy: [agent.agent],
        });
        continue;
      }

      // Keep the highest severity
      if (severityRank[finding.severity] > severityRank[existing.severity]) {
        existing.severity = finding.severity;
        existing.title = finding.title;
        existing.category = finding.category;
      }

      // Keep the highest confidence
      existing.confidence = Math.max(
        existing.confidence,
        finding.confidence,
      );

      // Track every agent that detected this issue
      if (!existing.detectedBy.includes(agent.agent)) {
        existing.detectedBy.push(agent.agent);
      }

      // Keep the most detailed explanation
      if (finding.explanation.length > existing.explanation.length) {
        existing.explanation = finding.explanation;
      }

      // Keep the most useful remediation
      if (finding.remediation.length > existing.remediation.length) {
        existing.remediation = finding.remediation;
      }
    }
  }

  return Array.from(findingMap.values());
}