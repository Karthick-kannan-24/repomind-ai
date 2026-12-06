import type { FindingSeverity } from "./finding";

export interface AnalysisApiRepository {
  name: string;
  fullName: string;
  description: string | null;
  url: string;
  defaultBranch: string;
}

export interface ScanStats {
  totalFiles: number;
  eligibleFiles: number;
  selectedFiles: number;
  fetchedSourceFiles: number;
  contextFiles: number;
  skippedFiles: number;
  contextCharacters: number;
  estimatedTokens: number;
  contextTruncated: boolean;
}

export interface ScanResult {
  stats: ScanStats;
  treeTruncated: boolean;
  techStack: {
    languages: string[];
    frameworks: string[];
    libraries: string[];
    databases: string[];
    tools: string[];
  };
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

export type FindingVerificationStatus =
  | "verified"
  | "unverified"
  | "needs_review";

export interface FindingVerificationResult {
  status: FindingVerificationStatus;
  reason: string;
}

export type ConfidenceAssessmentStatus =
  | "supported"
  | "uncertain"
  | "unsupported";

export interface ConfidenceAssessment {
  originalConfidence: number;
  evidenceMatch: boolean;
  status: ConfidenceAssessmentStatus;
  reasons: string[];
}

export interface AnalysisFinding {
  title: string;
  severity: FindingSeverity;
  confidence: number;
  category: string;
  filePath: string;
  evidence: string;
  explanation: string;
  remediation: string;
  detectedBy: string[];
  evidenceValidation?: EvidenceValidationResult;
  findingVerification?: FindingVerificationResult;
  confidenceAssessment?: ConfidenceAssessment;
}

export interface AgentResult {
  agent: string;
  status: "completed" | "failed" | "skipped";
  durationMs: number;
  findings: AnalysisFinding[];
  summary?: string;
  recommendations?: string[];
  error?: string;
  skipReason?: string;
}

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

export interface AnalysisMetrics {
  totalFindings: number;
  severityDistribution: SeverityDistribution;
  riskScore: number;
  healthScore: number;
  averageConfidence: number;
  verificationDistribution?: VerificationDistribution;
  riskBreakdown?: RiskBreakdown;
}

export interface ExecutiveSummary {
  assessment: string;
  riskOverview: string;
  topPriorities: string[];
  positiveObservations: string[];
}

export type AnalysisStatus = "completed" | "partial" | "failed";

export interface AnalysisReport {
  repositoryName: string;
  generatedAt: string;
  status: AnalysisStatus;
  agents: AgentResult[];
  completedAgents: number;
  failedAgents: number;
  findings: AnalysisFinding[];
  recommendations: string[];
  metrics: AnalysisMetrics | null;
  executiveSummary: ExecutiveSummary | null;
  summaryError?: string;
  totalDurationMs: number;
}

export interface AnalysisApiData {
  id: string;
  createdAt: string;
  repository: AnalysisApiRepository;
  scan: ScanResult;
  analysis: AnalysisReport;
}

export interface AnalysisApiResponse {
  success: boolean;
  message: string;
  data: AnalysisApiData;
}

export interface AnalysisHistoryItem {
  id: string;
  repositoryName: string;
  repositoryUrl: string;
  status: AnalysisStatus;
  healthScore: number | null;
  totalFindings: number;
  createdAt: string;
  severityDistribution: {
    critical: number;
    high: number;
    medium: number;
    low: number;
    info: number;
  };
}

export interface AnalysisHistoryResponse {
  success: boolean;
  data: AnalysisHistoryItem[];
}

export interface SecurityOverviewReport {
  id: string;
  repositoryName: string;
  repositoryUrl: string;
  createdAt: string;
  findings: AnalysisFinding[];
}

export interface SecurityOverviewResponse {
  success: boolean;
  data: SecurityOverviewReport[];
}

export interface AnalysisDetailResponse {
  success: boolean;
  data: AnalysisApiData & {
    id: string;
    createdAt: string;
  };
}

export type AnalysisJobStatus = "PENDING" | "RUNNING" | "COMPLETED" | "FAILED";

export interface AnalysisJob {
  id: string;
  repositoryUrl: string;
  repositoryName: string | null;
  status: AnalysisJobStatus;
  progress: number;
  currentStep: string | null;
  errorMessage: string | null;
  analysisId: string | null;
  createdAt: string;
  updatedAt: string;
  startedAt: string | null;
  completedAt: string | null;
}

export interface AnalysisJobCreateResponse {
  success: boolean;
  message: string;
  data: Pick<
    AnalysisJob,
    "id" | "repositoryUrl" | "status" | "progress" | "currentStep" | "createdAt"
  >;
}

export interface AnalysisJobsResponse {
  success: boolean;
  data: AnalysisJob[];
}

export interface AnalysisJobResponse {
  success: boolean;
  data: AnalysisJob;
}
