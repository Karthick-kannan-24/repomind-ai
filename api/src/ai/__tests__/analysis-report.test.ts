import { beforeEach, describe, expect, it, vi } from "vitest";

const { runAnalysisAgentsMock, generateExecutiveSummaryMock } = vi.hoisted(
  () => ({
    runAnalysisAgentsMock: vi.fn(),
    generateExecutiveSummaryMock: vi.fn(),
  }),
);

vi.mock("../agents/agent-orchestrator.js", () => ({
  runAnalysisAgents: runAnalysisAgentsMock,
}));

vi.mock("../executive-summary.js", () => ({
  generateExecutiveSummary: generateExecutiveSummaryMock,
}));

import { generateAnalysisReport } from "../analysis-report.js";

function createOrchestratorResult(
  options: {
    completedAgents?: number;
    failedAgents?: number;
    agents?: Array<{
      agent: string;
      status: "completed" | "failed" | "skipped";
      durationMs: number;
      findingsCount: number;
      skipReason?: string;
    }>;
  } = {},
) {
  return {
    repositoryName: "test/repository",
    agents: options.agents ?? [],
    findings: [],
    recommendations: [],
    completedAgents: options.completedAgents ?? 3,
    failedAgents: options.failedAgents ?? 0,
    totalDurationMs: 100,
  };
}

describe("generateAnalysisReport", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    runAnalysisAgentsMock.mockResolvedValue(createOrchestratorResult());
    generateExecutiveSummaryMock.mockResolvedValue({});
  });

  it("returns completed when all executed agents succeed", async () => {
    const report = await generateAnalysisReport({
      repositoryName: "test/repository",
      files: [],
    });

    expect(report.status).toBe("completed");
    expect(report.completedAgents).toBe(3);
    expect(report.failedAgents).toBe(0);
    expect(report.metrics).not.toBeNull();
  });

  it("returns partial when at least one agent fails", async () => {
    runAnalysisAgentsMock.mockResolvedValue(
      createOrchestratorResult({
        completedAgents: 2,
        failedAgents: 1,
      }),
    );

    const report = await generateAnalysisReport({
      repositoryName: "test/repository",
      files: [],
    });

    expect(report.status).toBe("partial");
    expect(report.completedAgents).toBe(2);
    expect(report.failedAgents).toBe(1);
    expect(report.metrics).not.toBeNull();
  });

  it("returns failed when no agents complete", async () => {
    runAnalysisAgentsMock.mockResolvedValue(
      createOrchestratorResult({
        completedAgents: 0,
        failedAgents: 3,
      }),
    );

    const report = await generateAnalysisReport({
      repositoryName: "test/repository",
      files: [],
    });

    expect(report.status).toBe("failed");
    expect(report.metrics).toBeNull();
    expect(report.executiveSummary).toBeNull();
    expect(generateExecutiveSummaryMock).not.toHaveBeenCalled();
  });

  it("does not treat skipped agents as failures", async () => {
    runAnalysisAgentsMock.mockResolvedValue(
      createOrchestratorResult({
        completedAgents: 3,
        failedAgents: 0,
        agents: [
          {
            agent: "Security Agent",
            status: "completed",
            durationMs: 100,
            findingsCount: 1,
          },
          {
            agent: "UI/UX Agent",
            status: "skipped",
            durationMs: 0,
            findingsCount: 0,
            skipReason: "No frontend files available for analysis.",
          },
        ],
      }),
    );

    const report = await generateAnalysisReport({
      repositoryName: "test/repository",
      files: [],
    });

    expect(report.status).toBe("completed");
    expect(report.failedAgents).toBe(0);
    expect(report.agents.some((agent) => agent.status === "skipped")).toBe(true);
  });

  it("preserves report status when executive summary generation fails", async () => {
    generateExecutiveSummaryMock.mockRejectedValue(
      new Error("Summary provider unavailable"),
    );

    const report = await generateAnalysisReport({
      repositoryName: "test/repository",
      files: [],
    });

    expect(report.status).toBe("completed");
    expect(report.executiveSummary).toBeNull();
    expect(report.summaryError).toBe("Summary provider unavailable");
  });
});
