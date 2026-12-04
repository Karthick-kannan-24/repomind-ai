
import { describe, expect, it } from "vitest";
import { calculateReportMetrics } from "../report-metrics.js";
import type { DeduplicatedFinding } from "../finding-deduplicator.js";

function createFinding(
  status?: "verified" | "unverified" | "needs_review",
): DeduplicatedFinding {
  return {
    title: "Test finding",
    category: "Security",
    severity: "high",
    filePath: "src/test.ts",
    evidence: "Test evidence",
    explanation: "Test explanation",
    remediation: "Test remediation",
    confidence: 1,
    detectedBy: ["Security Agent"],
    ...(status && {
      findingVerification: {
        status,
        reason: "Test verification",
      },
    }),
  };
}

describe("calculateReportMetrics", () => {
  it("counts all verification statuses correctly", () => {
    const metrics = calculateReportMetrics([
      createFinding("verified"),
      createFinding("unverified"),
      createFinding("needs_review"),
    ]);

    expect(metrics.verificationDistribution).toEqual({
      verified: 1,
      unverified: 1,
      needsReview: 1,
    });
  });

  it("counts findings without verification metadata as needsReview", () => {
    const metrics = calculateReportMetrics([createFinding()]);

    expect(metrics.verificationDistribution).toEqual({
      verified: 0,
      unverified: 0,
      needsReview: 1,
    });
  });

  it("preserves existing risk and health calculations", () => {
    const metrics = calculateReportMetrics([
      createFinding("verified"),
      { ...createFinding("needs_review"), severity: "critical", confidence: 1 },
    ]);

    expect(metrics.riskScore).toBe(50);
    expect(metrics.healthScore).toBe(50);
  });

  it("returns zero verification counts for empty findings", () => {
    const metrics = calculateReportMetrics([]);

    expect(metrics.verificationDistribution).toEqual({
      verified: 0,
      unverified: 0,
      needsReview: 0,
    });
  });
});
