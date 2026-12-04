
import { describe, expect, it } from "vitest";
import { assessFindingConfidence } from "../confidence-assessor.js";
import type { AgentResponse } from "../ai.schemas.js";
import type { EvidenceValidationResult } from "../evidence-validator.js";

type Finding = AgentResponse["findings"][number];

function createFinding(confidence: number): Finding {
  return {
    title: "SQL injection vulnerability",
    severity: "critical",
    confidence,
    category: "injection",
    filePath: "src/db/user.ts",
    evidence: "db.query(query)",
    explanation: "Unsafe query construction can expose user data.",
    remediation: "Use parameterized queries.",
  };
}

const matchedEvidence: EvidenceValidationResult = {
  status: "verified",
};

describe("Confidence Assessor", () => {
  it("marks confidence 0.49 as unsupported", () => {
    const result = assessFindingConfidence(
      createFinding(0.49),
      matchedEvidence,
    );

    expect(result.status).toBe("unsupported");
  });

  it("marks confidence 0.50 as uncertain", () => {
    const result = assessFindingConfidence(
      createFinding(0.5),
      matchedEvidence,
    );

    expect(result.status).toBe("uncertain");
  });

  it("marks confidence 0.74 as uncertain", () => {
    const result = assessFindingConfidence(
      createFinding(0.74),
      matchedEvidence,
    );

    expect(result.status).toBe("uncertain");
  });

  it("marks confidence 0.75 as supported", () => {
    const result = assessFindingConfidence(
      createFinding(0.75),
      matchedEvidence,
    );

    expect(result.status).toBe("supported");
  });

  it("preserves high confidence values", () => {
    const result = assessFindingConfidence(
      createFinding(0.9),
      matchedEvidence,
    );

    expect(result.originalConfidence).toBe(0.9);
    expect(result.status).toBe("supported");
  });

  it("marks unmatched evidence as unsupported", () => {
    const result = assessFindingConfidence(
      createFinding(0.95),
      {
        status: "evidence_not_found",
        reason: "Evidence does not match source.",
      },
    );

    expect(result.status).toBe("unsupported");
    expect(result.evidenceMatch).toBe(false);
    expect(result.reasons).toContain(
      "Evidence does not match source.",
    );
  });
});
