import { runSecurityAgent } from "./security-agent.js";
import { runArchitectureAgent } from "./architecture-agent.js";
import { runQualityAgent } from "./quality-agent.js";
import { deduplicateFindings } from "../finding-deduplicator.js";
import type { DeduplicatedFinding } from "../finding-deduplicator.js";
import type { AgentResponse } from "../ai.schemas.js";
import { validateFindingEvidence } from "../evidence-validator.js";
import { verifyFinding } from "../finding-verifier.js";
import { assessFindingConfidence } from "../confidence-assessor.js";
import { runUiUxAgent } from "./ui-ux-agent.js";
import { detectInterfaceType } from "./interface-file-detector.js";

export type AgentStatus = "completed" | "failed" | "skipped";

export interface AgentExecution {
  agent: string;
  status: AgentStatus;
  durationMs: number;
  findingsCount: number;
  result?: AgentResponse;
  error?: string;
  skipReason?: string;
}

export interface OrchestratorResult {
  repositoryName: string;
  agents: AgentExecution[];
  findings: DeduplicatedFinding[];
  recommendations: string[];
  completedAgents: number;
  failedAgents: number;
  totalDurationMs: number;
}

export interface OrchestratorInput {
  repositoryName: string;
  files: { path: string; content: string }[];
  signal?: AbortSignal;
  onProgress?: (progress: number, currentStep: string) => Promise<void>;
}

async function executeAgent(
  agentName: string,
  agentFn: (input: OrchestratorInput) => Promise<AgentResponse>,
  input: OrchestratorInput,
): Promise<AgentExecution> {
  const startTime = Date.now();

  try {
    const result = await agentFn(input);

    return {
      agent: agentName,
      status: "completed",
      durationMs: Date.now() - startTime,
      findingsCount: result.findings.length,
      result,
    };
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

    console.error(`[${agentName}] Failed:`, error);

    return {
      agent: agentName,
      status: "failed",
      durationMs: Date.now() - startTime,
      findingsCount: 0,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

function isProviderUnavailable(agent: AgentExecution): boolean {
  const error = agent.error?.toLowerCase() ?? "";

  return (
    error.includes("503") ||
    error.includes("504") ||
    error.includes("unavailable") ||
    error.includes("high demand") ||
    error.includes("deadline_exceeded")
  );
}

export async function runAnalysisAgents(
  input: OrchestratorInput,
): Promise<OrchestratorResult> {
  const startTime = Date.now();

  const agents: AgentExecution[] = [];

  const agentDefinitions: {
    name: string;
    fn: (input: OrchestratorInput) => Promise<AgentResponse>;
  }[] = [
    { name: "Security Agent", fn: runSecurityAgent },
    { name: "Architecture Agent", fn: runArchitectureAgent },
    { name: "Code Quality Agent", fn: runQualityAgent },
    {
      name: "UI/UX Agent",
      fn: runUiUxAgent,
    },
  ];

  for (const [index, agent] of agentDefinitions.entries()) {
    input.signal?.throwIfAborted();

    const agentProgress = 20 + index * 15;

    await input.onProgress?.(agentProgress, `${agent.name} running`);

    if (
      agent.name === "UI/UX Agent" &&
      detectInterfaceType(input.files) === "unknown"
    ) {
      agents.push({
        agent: agent.name,
        status: "skipped",
        durationMs: 0,
        findingsCount: 0,
        skipReason: "No frontend files available for analysis.",
      });

      await input.onProgress?.(agentProgress + 12, `${agent.name} skipped`);

      continue;
    }

    const result = await executeAgent(agent.name, agent.fn, input);

    agents.push(result);

    await input.onProgress?.(
      agentProgress + 12,
      `${agent.name} ${result.status}`,
    );

    if (result.status === "failed" && isProviderUnavailable(result)) {
      console.warn(
        `AI provider unavailable. Skipping remaining agents after ${agent.name}.`,
      );

      const remainingAgents = agentDefinitions.slice(index + 1);

      for (const remainingAgent of remainingAgents) {
        agents.push({
          agent: remainingAgent.name,
          status: "skipped",
          durationMs: 0,
          findingsCount: 0,
          skipReason: `Skipped because the AI provider became unavailable after ${agent.name}.`,
        });
      }

      break;
    }
  }

  const successfulAgents = agents.filter(
    (agent) => agent.status === "completed",
  );

  const deduplicatedFindings = deduplicateFindings(
    successfulAgents.map((agent) => ({
      agent: agent.agent,
      findings: agent.result?.findings ?? [],
    })),
  );

  const findings = deduplicatedFindings.map((finding) => {
    const evidenceValidation = validateFindingEvidence(finding, input.files);

    const findingVerification = verifyFinding(evidenceValidation);

    const confidenceAssessment = assessFindingConfidence(
      finding,
      evidenceValidation,
    );

    return {
      ...finding,
      evidenceValidation,
      findingVerification,
      confidenceAssessment,
    };
  });

  const allRecommendations = successfulAgents.flatMap(
    (agent) => agent.result?.recommendations ?? [],
  );

  // Remove duplicate recommendations
  const recommendations = [...new Set(allRecommendations)];

  return {
    repositoryName: input.repositoryName,
    agents,
    findings: findings,
    recommendations,
    completedAgents: successfulAgents.length,
    failedAgents: agents.filter((agent) => agent.status === "failed").length,
    totalDurationMs: Date.now() - startTime,
  };
}
