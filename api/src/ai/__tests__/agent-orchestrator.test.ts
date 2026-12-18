import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  runSecurityAgent,
  runArchitectureAgent,
  runQualityAgent,
  runUiUxAgent,
} = vi.hoisted(() => ({
  runSecurityAgent: vi.fn(),
  runArchitectureAgent: vi.fn(),
  runQualityAgent: vi.fn(),
  runUiUxAgent: vi.fn(),
}));

vi.mock("../agents/security-agent.js", () => ({
  runSecurityAgent,
}));

vi.mock("../agents/architecture-agent.js", () => ({
  runArchitectureAgent,
}));

vi.mock("../agents/quality-agent.js", () => ({
  runQualityAgent,
}));

vi.mock("../agents/ui-ux-agent.js", () => ({
  runUiUxAgent,
}));

import { runAnalysisAgents } from "../agents/agent-orchestrator.js";

describe("Agent Orchestrator", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    runSecurityAgent.mockResolvedValue({
      agent: "Security Agent",
      summary: "Security analysis completed.",
      findings: [
        {
          title: "SQL injection vulnerability",
          severity: "critical",
          confidence: 0.95,
          category: "injection",
          filePath: "src/db/user.ts",
          evidence: 'db.query("SELECT * FROM users WHERE id=" + userId)',
          explanation: "User input is concatenated into a SQL query.",
          remediation: "Use parameterized queries.",
        },
        {
          title: "Unsafe HTML rendering",
          severity: "high",
          confidence: 0.9,
          category: "xss",
          filePath: "src/db/user.ts",
          evidence: "dangerouslySetInnerHTML",
          explanation: "Potentially unsafe HTML rendering.",
          remediation: "Sanitize HTML before rendering.",
        },
      ],
      recommendations: [],
    });

    runArchitectureAgent.mockResolvedValue({
      agent: "Architecture Agent",
      summary: "Architecture analysis completed.",
      findings: [],
      recommendations: [],
    });

    runQualityAgent.mockResolvedValue({
      agent: "Code Quality Agent",
      summary: "Code quality analysis completed.",
      findings: [],
      recommendations: [],
    });

    runUiUxAgent.mockResolvedValue({
      agent: "UI/UX Agent",
      summary: "UI/UX analysis completed.",
      findings: [],
      recommendations: [],
    });
  });

  it("validates evidence and preserves unverified findings", async () => {
    const result = await runAnalysisAgents({
      repositoryName: "test-repository",
      files: [
        {
          path: "src/db/user.ts",
          content: `
            const query =
              'db.query("SELECT * FROM users WHERE id=" + userId)';
          `,
        },
      ],
    });

    expect(result.findings).toHaveLength(2);

    const verifiedFinding = result.findings.find(
      (finding) => finding.title === "SQL injection vulnerability",
    );

    const unverifiedFinding = result.findings.find(
      (finding) => finding.title === "Unsafe HTML rendering",
    );

    // Evidence validation
    expect(verifiedFinding?.evidenceValidation).toEqual({
      status: "verified",
      startLine: 3,
      endLine: 3,
    });

    expect(unverifiedFinding?.evidenceValidation?.status).toBe(
      "evidence_not_found",
    );

    // Finding verification
    expect(verifiedFinding?.findingVerification).toEqual(
      expect.objectContaining({
        status: "needs_review",
      }),
    );

    expect(unverifiedFinding?.findingVerification).toEqual(
      expect.objectContaining({
        status: "unverified",
      }),
    );

    // Confidence assessment
    expect(verifiedFinding?.confidenceAssessment).toEqual({
      originalConfidence: 0.95,
      evidenceMatch: true,
      status: "supported",
      reasons: [
        "Source evidence matches the repository and AI confidence is at least 0.75.",
      ],
    });

    expect(unverifiedFinding?.confidenceAssessment).toEqual(
      expect.objectContaining({
        originalConfidence: 0.9,
        evidenceMatch: false,
        status: "unsupported",
      }),
    );

    // UI/UX agent should be skipped when no frontend files exist.
    expect(runUiUxAgent).not.toHaveBeenCalled();

    expect(result.agents).toContainEqual(
      expect.objectContaining({
        agent: "UI/UX Agent",
        status: "skipped",
        skipReason: "No frontend files available for analysis.",
      }),
    );

    expect(result.completedAgents).toBe(3);
    expect(result.failedAgents).toBe(0);
  });

  it("runs the UI/UX agent when frontend files are available", async () => {
    const result = await runAnalysisAgents({
      repositoryName: "test-repository",
      files: [
        {
          path: "src/components/Button.tsx",
          content: `
            export function Button() {
              return <button>Submit</button>;
            }
          `,
        },
      ],
    });

    expect(runUiUxAgent).toHaveBeenCalledTimes(1);

    expect(result.agents).toContainEqual(
      expect.objectContaining({
        agent: "UI/UX Agent",
        status: "completed",
      }),
    );

    expect(result.completedAgents).toBe(4);
    expect(result.failedAgents).toBe(0);
  });

  it("marks remaining agents as skipped when the AI provider is unavailable", async () => {
    runSecurityAgent.mockRejectedValueOnce(
      new Error("503 Service Unavailable"),
    );

    const result = await runAnalysisAgents({
      repositoryName: "test-repository",
      files: [
        {
          path: "src/components/Button.tsx",
          content:
            "export function Button() { return <button>Submit</button>; }",
        },
      ],
    });

    expect(result.agents).toHaveLength(4);

    expect(result.agents[0]).toEqual(
      expect.objectContaining({
        agent: "Security Agent",
        status: "failed",
      }),
    );

    expect(result.agents.slice(1)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          agent: "Architecture Agent",
          status: "skipped",
        }),
        expect.objectContaining({
          agent: "Code Quality Agent",
          status: "skipped",
        }),
        expect.objectContaining({
          agent: "UI/UX Agent",
          status: "skipped",
        }),
      ]),
    );

    expect(result.completedAgents).toBe(0);
    expect(result.failedAgents).toBe(1);

    expect(runArchitectureAgent).not.toHaveBeenCalled();
    expect(runQualityAgent).not.toHaveBeenCalled();
    expect(runUiUxAgent).not.toHaveBeenCalled();
  });

  it("marks remaining agents as skipped when Gemini returns 504", async () => {
    runSecurityAgent.mockRejectedValueOnce(new Error("504 DEADLINE_EXCEEDED"));

    const result = await runAnalysisAgents({
      repositoryName: "test-repository",
      files: [
        {
          path: "src/components/Button.tsx",
          content:
            "export function Button() { return <button>Submit</button>; }",
        },
      ],
    });

    expect(result.agents).toHaveLength(4);

    expect(result.agents[0]).toEqual(
      expect.objectContaining({
        agent: "Security Agent",
        status: "failed",
      }),
    );

    expect(result.agents.slice(1)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          agent: "Architecture Agent",
          status: "skipped",
        }),
        expect.objectContaining({
          agent: "Code Quality Agent",
          status: "skipped",
        }),
        expect.objectContaining({
          agent: "UI/UX Agent",
          status: "skipped",
        }),
      ]),
    );

    expect(result.completedAgents).toBe(0);
    expect(result.failedAgents).toBe(1);

    expect(runArchitectureAgent).not.toHaveBeenCalled();
    expect(runQualityAgent).not.toHaveBeenCalled();
    expect(runUiUxAgent).not.toHaveBeenCalled();
  });

  it("stops subsequent agents when the analysis is cancelled", async () => {
    const controller = new AbortController();
    const abortReason = new Error("Analysis cancelled");

    runSecurityAgent.mockImplementationOnce(async () => {
      controller.abort(abortReason);
      throw abortReason;
    });

    await expect(
      runAnalysisAgents({
        repositoryName: "test-repository",
        files: [
          {
            path: "src/components/Button.tsx",
            content: "export function Button() { return <button />; }",
          },
        ],
        signal: controller.signal,
      }),
    ).rejects.toBe(abortReason);

    expect(runSecurityAgent).toHaveBeenCalledTimes(1);
    expect(runArchitectureAgent).not.toHaveBeenCalled();
    expect(runQualityAgent).not.toHaveBeenCalled();
    expect(runUiUxAgent).not.toHaveBeenCalled();
  });
});
