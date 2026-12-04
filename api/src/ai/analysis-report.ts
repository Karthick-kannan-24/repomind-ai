import { runAnalysisAgents } from "./agents/agent-orchestrator.js";
import { calculateReportMetrics } from "./report-metrics.js";
import { generateExecutiveSummary } from "./executive-summary.js";

import type { OrchestratorInput } from "./agents/agent-orchestrator.js";
import type { OrchestratorResult } from "./agents/agent-orchestrator.js";
import type { ReportMetrics } from "./report-metrics.js";
import type { ExecutiveSummary } from "./executive-summary.js";

export type AnalysisStatus = "completed" | "partial" | "failed";

export interface AnalysisReport {
  repositoryName: string;
  generatedAt: string;
  status: AnalysisStatus;

  agents: OrchestratorResult["agents"];
  completedAgents: number;
  failedAgents: number;

  findings: OrchestratorResult["findings"];
  recommendations: string[];

  metrics: ReportMetrics | null;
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

  // 2. Determine the actual analysis status
  const status: AnalysisStatus =
    orchestratorResult.completedAgents === 0
      ? "failed"
      : orchestratorResult.failedAgents > 0
        ? "partial"
        : "completed";

  // 3. Calculate metrics only when at least one agent succeeded
  const metrics =
    status === "failed"
      ? null
      : calculateReportMetrics(orchestratorResult.findings);

  // 4. Generate executive summary only if analysis has usable results
  let executiveSummary: ExecutiveSummary | null = null;
  let summaryError: string | undefined;

  if (metrics) {
    try {
      executiveSummary = await generateExecutiveSummary({
        repositoryName: input.repositoryName,
        metrics,
        findings: orchestratorResult.findings,
        signal: input.signal,
      });
    } catch (error) {
      if (input.signal?.aborted) {
        throw (
          input.signal.reason ??
          new DOMException("Analysis aborted", "AbortError")
        );
      }

      if (error instanceof Error && error.name === "AbortError") {
        throw error;
      }

      summaryError =
        error instanceof Error
          ? error.message
          : "Executive summary generation failed";
    }
  }

  // 5. Assemble unified report
  return {
    repositoryName: input.repositoryName,
    generatedAt: new Date().toISOString(),
    status,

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
