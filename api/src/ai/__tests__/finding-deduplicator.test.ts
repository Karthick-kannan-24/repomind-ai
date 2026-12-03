
import { describe, it, expect } from "vitest";
import {
  deduplicateFindings,
  type DeduplicatedFinding,
} from "../finding-deduplicator.js";
import type { Finding } from "../ai.schemas.js";

function createFinding(overrides: Partial<Finding> = {}): Finding {
  return {
    title: "SQL injection vulnerability",
    severity: "high",
    confidence: 0.9,
    category: "injection",
    filePath: "src/db/user.ts",
    evidence: "db.query('SELECT * FROM users WHERE id=' + userId)",
    explanation: "User-controlled input is concatenated into a SQL query.",
    remediation: "Use parameterized queries.",
    ...overrides,
  };
}

describe("deduplicateFindings", () => {
  it("merges duplicate findings from different agents", () => {
    const result = deduplicateFindings([
      {
        agent: "Security Agent",
        findings: [createFinding()],
      },
      {
        agent: "Code Quality Agent",
        findings: [createFinding()],
      },
    ]);

    expect(result).toHaveLength(1);
    expect(result[0].detectedBy).toEqual([
      "Security Agent",
      "Code Quality Agent",
    ]);
  });

  it("keeps different findings in the same file separate", () => {
    const result = deduplicateFindings([
      {
        agent: "Security Agent",
        findings: [
          createFinding({
            evidence: "query('SELECT * FROM users WHERE id=' + userId)",
          }),
          createFinding({
            title: "Unsafe SQL query",
            evidence: "query('DELETE FROM users WHERE id=' + userId)",
          }),
        ],
      },
    ]);

    expect(result).toHaveLength(2);
  });

  it("preserves the highest severity", () => {
    const result = deduplicateFindings([
      {
        agent: "Security Agent",
        findings: [createFinding({ severity: "medium" })],
      },
      {
        agent: "Architecture Agent",
        findings: [createFinding({ severity: "critical" })],
      },
    ]);

    expect(result[0].severity).toBe("critical");
  });

  it("preserves the highest confidence", () => {
    const result = deduplicateFindings([
      {
        agent: "Security Agent",
        findings: [createFinding({ confidence: 0.75 })],
      },
      {
        agent: "Code Quality Agent",
        findings: [createFinding({ confidence: 0.98 })],
      },
    ]);

    expect(result[0].confidence).toBe(0.98);
  });

  it("keeps finding details consistent when merging", () => {
    const result = deduplicateFindings([
      {
        agent: "Security Agent",
        findings: [
          createFinding({
            severity: "medium",
            title: "Unsafe database query",
            evidence: "query('SELECT * FROM users WHERE id=' + userId)",
            remediation: "Use prepared statements.",
          }),
        ],
      },
      {
        agent: "Architecture Agent",
        findings: [
          createFinding({
            severity: "critical",
            title: "Critical SQL injection",
            evidence: "query('SELECT * FROM users WHERE id=' + userId)",
            remediation: "Use parameterized queries.",
          }),
        ],
      },
    ]);

    expect(result[0]).toMatchObject({
      severity: "critical",
      title: "Critical SQL injection",
      evidence: "query('SELECT * FROM users WHERE id=' + userId)",
      remediation: "Use parameterized queries.",
    });
  });

  it("sorts findings by severity", () => {
    const result = deduplicateFindings([
      {
        agent: "Code Quality Agent",
        findings: [
          createFinding({ severity: "low", evidence: "low issue" }),
          createFinding({ severity: "critical", evidence: "critical issue" }),
          createFinding({ severity: "medium", evidence: "medium issue" }),
        ],
      },
    ]);

    expect(result.map((finding) => finding.severity)).toEqual([
      "critical",
      "medium",
      "low",
    ]);
  });

  it("returns an empty array when no findings exist", () => {
    const result = deduplicateFindings([
      {
        agent: "Security Agent",
        findings: [],
      },
    ]);

    expect(result).toEqual([]);
  });
});
