import { describe, expect, it } from "vitest";

import { validateFindingEvidence } from "../evidence-validator.js";

const finding = {
  title: "SQL injection",
  severity: "critical" as const,
  confidence: 0.95,
  category: "security",
  filePath: "src/routes/users.ts",
  evidence: 'const query = "SELECT * FROM users WHERE id = " + userId;',
  explanation: "User input is concatenated into SQL.",
  remediation: "Use parameterized queries.",
};

const files = [
  {
    path: "src/routes/users.ts",
    content: `
      const query =
        "SELECT * FROM users WHERE id = " + userId;
    `,
  },
];

describe("validateFindingEvidence", () => {
  it("returns correct line numbers when Unicode characters precede evidence", () => {
    const result = validateFindingEvidence(
      {
        ...finding,
        filePath: "src/example.ts",
        evidence: "const value = 1;",
      },
      [
        {
          path: "src/example.ts",
          content: 'const message = "🚀";\nconst value = 1;',
        },
      ],
    );

    expect(result.status).toBe("verified");
    expect(result.startLine).toBe(2);
    expect(result.endLine).toBe(2);
  });

  it("returns the correct line numbers for single-line evidence", () => {
    const result = validateFindingEvidence(
      {
        ...finding,
        evidence: "const value = 1;",
        filePath: "src/example.ts",
      },
      [
        {
          path: "src/example.ts",
          content: "\nconst value = 1;\n",
        },
      ],
    );

    expect(result.status).toBe("verified");
    expect(result.startLine).toBe(2);
    expect(result.endLine).toBe(2);
  });

  it("returns the correct line numbers for multi-line evidence", () => {
    const result = validateFindingEvidence(
      {
        ...finding,
        evidence: "const query = buildQuery(userId);",
        filePath: "src/example.ts",
      },
      [
        {
          path: "src/example.ts",
          content: "const query =\n  buildQuery(userId);\n",
        },
      ],
    );

    expect(result.status).toBe("verified");
    expect(result.startLine).toBe(1);
    expect(result.endLine).toBe(2);
  });
  it("rejects empty evidence", () => {
    const result = validateFindingEvidence(
      {
        ...finding,
        evidence: "",
      },
      files,
    );

    expect(result.status).toBe("evidence_not_found");
  });

  it("rejects whitespace-only evidence", () => {
    const result = validateFindingEvidence(
      {
        ...finding,
        evidence: "   \n\t  ",
      },
      files,
    );

    expect(result.status).toBe("evidence_not_found");
  });

  it("verifies exact source evidence", () => {
    const result = validateFindingEvidence(finding, [
      {
        path: finding.filePath,
        content: finding.evidence,
      },
    ]);

    expect(result.status).toBe("verified");
  });

  it("verifies evidence with different whitespace", () => {
    const result = validateFindingEvidence(finding, files);

    expect(result.status).toBe("verified");
  });

  it("returns file_not_found when the file does not exist", () => {
    const result = validateFindingEvidence(finding, []);

    expect(result.status).toBe("file_not_found");
  });

  it("returns evidence_not_found when evidence is absent", () => {
    const result = validateFindingEvidence(
      {
        ...finding,
        evidence: "dangerouslySetInnerHTML",
      },
      files,
    );

    expect(result.status).toBe("evidence_not_found");
  });

  it("normalizes Windows path separators", () => {
    const result = validateFindingEvidence(
      {
        ...finding,
        filePath: "src\\routes\\users.ts",
      },
      files,
    );

    expect(result.status).toBe("verified");
  });
});
