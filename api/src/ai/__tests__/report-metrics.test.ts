
import { describe, expect, it } from "vitest";
import { calculateReportMetrics } from "../report-metrics.js";
import type { DeduplicatedFinding } from "../finding-deduplicator.js";

function createFinding(
  options: {
    status?: "verified" | "unverified" | "needs_review";
    severity?: "critical" | "high" | "medium" | "low" | "info";
    confidence?: number;
  } = {},
): DeduplicatedFinding {
  return {
    title: "Test finding",
    category: "Security",
    severity: options.severity ?? "high",
    filePath: "src/test.ts",
    evidence: "Test evidence",
    explanation: "Test explanation",
    remediation: "Test remediation",
    confidence: options.confidence ?? 1,
    detectedBy: ["Security Agent"],
    ...(options.status && {
      findingVerification: {
        status: options.status,
        reason: "Test verification",
      },
    }),
  };
}

describe("calculateReportMetrics", () => {
  it("counts all verification statuses correctly", () => {
    const metrics = calculateReportMetrics([
      createFinding({ status: "verified" }),
      createFinding({ status: "unverified" }),
      createFinding({ status: "needs_review" }),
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
      createFinding({ status: "verified" }),
      createFinding({ severity: "critical", confidence: 1 }),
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

  it("calculates severity contributions using finding confidence", () => {
    const metrics = calculateReportMetrics([
      createFinding({ severity: "high", confidence: 0.9 }),
      createFinding({ severity: "medium", confidence: 0.8 }),
    ]);

    expect(metrics.riskBreakdown).toEqual({
      rawRisk: 26,
      severityContributions: {
        critical: 0,
        high: 18,
        medium: 8,
        low: 0,
        info: 0,
      },
      wasCapped: false,
    });

    expect(metrics.riskScore).toBe(26);
    expect(metrics.healthScore).toBe(74);
  });

  it("indicates when the risk score reaches the 100-point cap", () => {
    const metrics = calculateReportMetrics([
      createFinding({ severity: "critical" }),
      createFinding({ severity: "critical" }),
      createFinding({ severity: "critical" }),
      createFinding({ severity: "critical" }),
    ]);

    expect(metrics.riskBreakdown.rawRisk).toBe(120);
    expect(metrics.riskBreakdown.wasCapped).toBe(true);
    expect(metrics.riskScore).toBe(100);
    expect(metrics.healthScore).toBe(0);
  });
});
