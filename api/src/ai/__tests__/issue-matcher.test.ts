
import { describe, expect, it } from "vitest";

import { matchesExpectedIssue } from "../evaluation/issue-matcher.js";

import type { AgentResponse } from "../ai.schemas.js";

type Finding = AgentResponse["findings"][number];

function createFinding(title: string): Finding {
  return {
    title,
    severity: "high",
    confidence: 0.95,
    category: "Security",
    filePath: "src/config/database.ts",
    evidence: "password: 'SuperSecretPassword123!'",
    explanation: "Sensitive credentials are hardcoded in source code.",
    remediation: "Use environment variables.",
  };
}

describe("matchesExpectedIssue", () => {
  it("matches hardcoded database credentials", () => {
    expect(
      matchesExpectedIssue(
        "hardcoded credential",
        createFinding("Hardcoded Database Credentials"),
      ),
    ).toBe(true);
  });

  it("matches hardcoded database password", () => {
    expect(
      matchesExpectedIssue(
        "hardcoded credential",
        createFinding("Hardcoded Database Password"),
      ),
    ).toBe(true);
  });

  it("matches SQL injection", () => {
    expect(
      matchesExpectedIssue(
        "sql injection",
        createFinding("SQL Injection in getUser"),
      ),
    ).toBe(true);
  });

  it("matches N+1 query", () => {
    expect(
      matchesExpectedIssue(
        "n+1 query",
        createFinding("N+1 Query Pattern"),
      ),
    ).toBe(true);
  });

  it("does not match unrelated findings", () => {
    expect(
      matchesExpectedIssue(
        "hardcoded credential",
        createFinding("Missing Error Handling"),
      ),
    ).toBe(false);
  });
});
