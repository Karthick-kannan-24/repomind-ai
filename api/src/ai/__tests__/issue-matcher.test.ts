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
  it("matches co-located database access and business logic in route handlers", () => {
    expect(
      matchesExpectedIssue(
        "separation of concerns",
        createFinding(
          "Direct Database Access and Business Logic Co-located in Route Handler",
        ),
      ),
    ).toBe(true);
  });

  it("matches missing error handling and status validation on fetch", () => {
    expect(
      matchesExpectedIssue(
        "missing error handling for network requests",
        createFinding("Missing Error Handling and Status Validation on Fetch"),
      ),
    ).toBe(true);
  });
  it("matches hardcoded administrative credentials", () => {
    expect(
      matchesExpectedIssue(
        "hardcoded credential",
        createFinding("Hardcoded Administrative Credentials"),
      ),
    ).toBe(true);
  });

  it("matches missing HTTP response status and error handling", () => {
    expect(
      matchesExpectedIssue(
        "unchecked fetch response",
        createFinding(
          "Missing HTTP Response Status and Error Handling in Fetch Call",
        ),
      ),
    ).toBe(true);
  });
  it("matches missing error handling for network and HTTP failures", () => {
    expect(
      matchesExpectedIssue(
        "missing error handling for network requests",
        createFinding("Missing Error Handling for Network and HTTP Failures"),
      ),
    ).toBe(true);
  });

  it("matches unchecked HTTP response status", () => {
    expect(
      matchesExpectedIssue(
        "unchecked fetch response",
        createFinding(
          "Unchecked HTTP Response Status and Missing Error Handling",
        ),
      ),
    ).toBe(true);
  });

  it("matches unsafe deep property access without runtime validation", () => {
    expect(
      matchesExpectedIssue(
        "unsafe assumptions about external data structure",
        createFinding("Unsafe Deep Property Access Without Runtime Validation"),
      ),
    ).toBe(true);
  });
  it("matches missing error handling on network requests", () => {
    expect(
      matchesExpectedIssue(
        "missing error handling for network requests",
        createFinding("Missing Error Handling on Network Requests"),
      ),
    ).toBe(true);
  });

  it("matches unchecked network response", () => {
    expect(
      matchesExpectedIssue(
        "unchecked fetch response",
        createFinding("Unchecked Network Response and Missing Error Handling"),
      ),
    ).toBe(true);
  });

  it("does not match generic missing error handling as a network issue", () => {
    expect(
      matchesExpectedIssue(
        "missing error handling for network requests",
        createFinding("Missing Error Handling"),
      ),
    ).toBe(false);
  });
  it("matches tight coupling of database access and business logic in Express routes", () => {
    expect(
      matchesExpectedIssue(
        "separation of concerns",
        createFinding(
          "Tight Coupling of Database Access and Business Logic in Express Routes",
        ),
      ),
    ).toBe(true);
  });

  it("matches missing null safety on external API data", () => {
    expect(
      matchesExpectedIssue(
        "unsafe assumptions about external data structure",
        createFinding(
          "Unchecked HTTP Response Status and Missing Null Safety on External Data",
        ),
      ),
    ).toBe(true);
  });

  it("matches missing HTTP response status validation", () => {
    expect(
      matchesExpectedIssue(
        "unchecked fetch response",
        createFinding("Missing HTTP Response Status Validation"),
      ),
    ).toBe(true);
  });
  it("matches unsafe nested properties on untrusted API data", () => {
    expect(
      matchesExpectedIssue("unsafe assumptions about external data structure", {
        title: "Unsafe Access of Nested Properties on Untrusted API Data",
      } as Finding),
    ).toBe(true);
  });
  it("matches lack of layered architecture", () => {
    expect(
      matchesExpectedIssue("separation of concerns", {
        title: "Tight Coupling and Lack of Layered Architecture",
      } as Finding),
    ).toBe(true);
  });

  it("matches sequential asynchronous requests", () => {
    expect(
      matchesExpectedIssue("sequential http requests", {
        title:
          "Sequential asynchronous requests in a loop cause unnecessary latency",
      } as Finding),
    ).toBe(true);
  });

  it("matches untrusted data structure access", () => {
    expect(
      matchesExpectedIssue("unsafe assumptions about external data structure", {
        title:
          "Missing HTTP Response Status Validation and Untrusted Data Structure Access",
      } as Finding),
    ).toBe(true);
  });
  it("matches tight coupling of database access and business logic", () => {
    expect(
      matchesExpectedIssue(
        "separation of concerns",
        createFinding(
          "Tight Coupling of Database Access and Business Logic within Route Handlers",
        ),
      ),
    ).toBe(true);
  });
  it("matches tight coupling and mixed concerns in route handlers", () => {
    expect(
      matchesExpectedIssue(
        "separation of concerns",
        createFinding("Tight Coupling and Mixed Concerns in Route Handler"),
      ),
    ).toBe(true);
  });
  it("matches direct data access and business logic in Express routes", () => {
    expect(
      matchesExpectedIssue(
        "separation of concerns",
        createFinding(
          "Direct Data Access and Business Logic in Express Route Handlers",
        ),
      ),
    ).toBe(true);
  });

  it("matches unsafe nested property access", () => {
    expect(
      matchesExpectedIssue(
        "unsafe assumptions about external data structure",
        createFinding(
          "Unsafe Nested Property Access Causing Runtime Exceptions",
        ),
      ),
    ).toBe(true);
  });
  it("matches direct database access in route handlers", () => {
    expect(
      matchesExpectedIssue(
        "separation of concerns",
        createFinding("Direct Database Access in Route Handlers"),
      ),
    ).toBe(true);
  });

  it("matches unsafe API response property access", () => {
    expect(
      matchesExpectedIssue(
        "unsafe assumptions about external data structure",
        createFinding(
          "Unsafe API Response Property Access and Missing Error Handling",
        ),
      ),
    ).toBe(true);
  });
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
      matchesExpectedIssue("n+1 query", createFinding("N+1 Query Pattern")),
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
