
import { runSecurityAgent } from "./security-agent.js";
import { runArchitectureAgent } from "./architecture-agent.js";
import { runQualityAgent } from "./quality-agent.js";
import { deduplicateFindings } from "../finding-deduplicator.js";   
import type { DeduplicatedFinding } from "../finding-deduplicator.js";
import type { AgentResponse } from "../ai.schemas.js";

export type AgentStatus = "completed" | "failed";

export interface AgentExecution {
  agent: string;
  status: AgentStatus;
  durationMs: number;
  findingsCount: number;
  result?: AgentResponse;
  error?: string;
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
    return {
      agent: agentName,
      status: "failed",
      durationMs: Date.now() - startTime,
      findingsCount: 0,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

export async function runAnalysisAgents(
  input: OrchestratorInput,
): Promise<OrchestratorResult> {
  const startTime = Date.now();

  const agentTasks = [
    executeAgent("Security Agent", runSecurityAgent, input),
    executeAgent("Architecture Agent", runArchitectureAgent, input),
    executeAgent("Code Quality Agent", runQualityAgent, input),
  ];

  const agents = await Promise.all(agentTasks);

  const successfulAgents = agents.filter((agent) => agent.status === "completed");

 const findings = deduplicateFindings(
  successfulAgents.map((agent) => ({
    agent: agent.agent,
    findings: agent.result?.findings ?? [],
  })),
);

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
    failedAgents: agents.length - successfulAgents.length,
    totalDurationMs: Date.now() - startTime,
  };
}
