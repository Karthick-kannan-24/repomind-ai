import { beforeEach, describe, expect, it, vi } from "vitest";

const { runSecurityAgent, runArchitectureAgent, runQualityAgent } = vi.hoisted(
  () => ({
    runSecurityAgent: vi.fn(),
    runArchitectureAgent: vi.fn(),
    runQualityAgent: vi.fn(),
  }),
);

vi.mock("../agents/security-agent.js", () => ({
  runSecurityAgent,
}));

vi.mock("../agents/architecture-agent.js", () => ({
  runArchitectureAgent,
}));

vi.mock("../agents/quality-agent.js", () => ({
  runQualityAgent,
}));

import { runAnalysisAgents } from "../agents/agent-orchestrator.js";

describe("Agent Orchestrator Evidence Validation", () => {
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

    expect(unverifiedFinding?.findingVerification).toEqual(
      expect.objectContaining({
        status: "unverified",
      }),
    );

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
  });
});
