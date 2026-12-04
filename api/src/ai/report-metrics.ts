
import type { DeduplicatedFinding } from "./finding-deduplicator.js";

export interface SeverityDistribution {
  critical: number;
  high: number;
  medium: number;
  low: number;
  info: number;
}

export interface VerificationDistribution {
  verified: number;
  unverified: number;
  needsReview: number;
}

export interface RiskBreakdown {
  rawRisk: number;
  severityContributions: SeverityDistribution;
  wasCapped: boolean;
}

export interface ReportMetrics {
  totalFindings: number;
  severityDistribution: SeverityDistribution;
  riskScore: number;
  healthScore: number;
  averageConfidence: number;
  verificationDistribution: VerificationDistribution;
  riskBreakdown: RiskBreakdown;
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

  const severityContributions: SeverityDistribution = {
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
    const severity = finding.severity;

    severityDistribution[severity]++;

    const contribution = riskWeights[severity] * finding.confidence;

    weightedRisk += contribution;
    severityContributions[severity] += contribution;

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

  const rawRisk = Math.round(weightedRisk * 100) / 100;
  const wasCapped = rawRisk > 100;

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
    riskBreakdown: {
      rawRisk,
      severityContributions: {
        critical: Math.round(severityContributions.critical * 100) / 100,
        high: Math.round(severityContributions.high * 100) / 100,
        medium: Math.round(severityContributions.medium * 100) / 100,
        low: Math.round(severityContributions.low * 100) / 100,
        info: Math.round(severityContributions.info * 100) / 100,
      },
      wasCapped,
    },
  };
}
