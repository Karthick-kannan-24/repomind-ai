import type { DeduplicatedFinding } from "./finding-deduplicator.js";

export interface SeverityDistribution {
  critical: number;
  high: number;
  medium: number;
  low: number;
  info: number;
}

export interface ReportMetrics {
  totalFindings: number;
  severityDistribution: SeverityDistribution;
  riskScore: number;
  healthScore: number;
  averageConfidence: number;
  verificationDistribution: VerificationDistribution;
}

export interface VerificationDistribution {
  verified: number;
  unverified: number;
  needsReview: number;
}

const riskWeights: Record<keyof SeverityDistribution, number> = {
  critical: 30,
  high: 20,
  medium: 10,
  low: 4,
  info: 1,
};

export function calculateReportMetrics(
  findings: DeduplicatedFinding[],
): ReportMetrics {
  const severityDistribution: SeverityDistribution = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    info: 0,
  };

  const verificationDistribution: VerificationDistribution = {
    verified: 0,
    unverified: 0,
    needsReview: 0,
  };

  let weightedRisk = 0;
  let totalConfidence = 0;

  for (const finding of findings) {
    severityDistribution[finding.severity]++;

    weightedRisk += riskWeights[finding.severity] * finding.confidence;

    totalConfidence += finding.confidence;

    const verificationStatus = finding.findingVerification?.status;

    if (verificationStatus === "verified") {
      verificationDistribution.verified++;
    } else if (verificationStatus === "unverified") {
      verificationDistribution.unverified++;
    } else {
      verificationDistribution.needsReview++;
    }
  }

  const riskScore = Math.min(100, Math.round(weightedRisk));

  const healthScore = Math.max(0, 100 - riskScore);

  const averageConfidence =
    findings.length === 0
      ? 0
      : Math.round((totalConfidence / findings.length) * 100) / 100;

  return {
    totalFindings: findings.length,
    severityDistribution,
    riskScore,
    healthScore,
    averageConfidence,
    verificationDistribution,
  };
}
