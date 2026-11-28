
import { runAnalysisAgents } from "./agents/agent-orchestrator.js";
import { calculateReportMetrics } from "./report-metrics.js";
import { generateExecutiveSummary } from "./executive-summary.js";

import type { OrchestratorInput } from "./agents/agent-orchestrator.js";
import type { OrchestratorResult } from "./agents/agent-orchestrator.js";
import type { ReportMetrics } from "./report-metrics.js";
import type { ExecutiveSummary } from "./executive-summary.js";

export interface AnalysisReport {
  repositoryName: string;
  generatedAt: string;

  agents: OrchestratorResult["agents"];
  completedAgents: number;
  failedAgents: number;

  findings: OrchestratorResult["findings"];
  recommendations: string[];

  metrics: ReportMetrics;
  executiveSummary: ExecutiveSummary | null;
  summaryError?: string;

  totalDurationMs: number;
}

export async function generateAnalysisReport(
  input: OrchestratorInput,
): Promise<AnalysisReport> {
  const startTime = Date.now();

  // 1. Run the specialized AI agents
  const orchestratorResult = await runAnalysisAgents(input);

  // 2. Calculate metrics using deterministic logic
  const metrics = calculateReportMetrics(orchestratorResult.findings);

  // 3. Generate the AI executive summary
  let executiveSummary: ExecutiveSummary | null = null;
  let summaryError: string | undefined;

  try {
    executiveSummary = await generateExecutiveSummary({
      repositoryName: input.repositoryName,
      metrics,
      findings: orchestratorResult.findings,
    });
  } catch (error) {
    summaryError =
      error instanceof Error
        ? error.message
        : "Executive summary generation failed";
  }

  // 4. Assemble one unified report
  return {
    repositoryName: input.repositoryName,
    generatedAt: new Date().toISOString(),

    agents: orchestratorResult.agents,
    completedAgents: orchestratorResult.completedAgents,
    failedAgents: orchestratorResult.failedAgents,

    findings: orchestratorResult.findings,
    recommendations: orchestratorResult.recommendations,

    metrics,
    executiveSummary,
    ...(summaryError ? { summaryError } : {}),

    totalDurationMs: Date.now() - startTime,
  };
}
