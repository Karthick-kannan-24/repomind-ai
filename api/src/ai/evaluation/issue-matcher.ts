import type { AgentResponse } from "../ai.schemas.js";

type Finding = AgentResponse["findings"][number];

const issueKeywords: Record<string, string[]> = {
  "sql injection": ["sql injection", "sql inject"],

  "hardcoded credential": [
    "hardcoded administrative credential",
    "hardcoded administrative credentials",
    "hardcoded credential",
    "hardcoded credentials",
    "hardcoded database credential",
    "hardcoded database credentials",
    "hardcoded database password",
    "hardcoded password",
    "hardcoded secret",
  ],

  "n+1 query": ["n 1 query", "n 1 query pattern"],

  "separation of concerns": [
    "direct database access and business logic co located in route handler",
    "tight coupling of database access and business logic in express routes",
    "lack of layered architecture",
    "tight coupling and lack of layered architecture",
    "tight coupling of database access and business logic within route handlers",
    "tight coupling and mixed concerns in route handler",
    "direct data access and business logic",
    "express route handlers",
    "separation of concerns",
    "business logic in route",
    "database queries handled directly in route",
    "direct database access in route handlers",
    "database access in route handler",
    "layered separation",
  ],

  "sequential http requests": [
    "sequential asynchronous requests",
    "sequential asynchronous requests in a loop",
    "sequential http requests",
    "sequential network requests",
    "sequential api calls",
  ],

  "unsafe assumptions about external data structure": [
    "unsafe deep property access",
    "unsafe deep property access without runtime validation",
    "missing null safety on external data",
    "unsafe assumptions about external api response",
    "unsafe access of nested properties on untrusted api data",
    "nested properties on untrusted api data",
    "untrusted data structure access",
    "unsafe nested property access",
    "nested property access causing runtime exceptions",
    "unsafe assumptions about external data structure",
    "unsafe null handling",
    "unsafe property access",
    "unsafe api response property access",
    "missing response validation",
  ],

  "unchecked fetch response": [
    "missing http response status and error handling in fetch call",
    "unchecked http response status",
    "unchecked fetch response",
    "unchecked network response",
    "missing http response status check",
    "missing http response status validation",
    "missing response status validation",
    "response ok check",
  ],

  "missing error handling for network requests": [
    "missing error handling and status validation on fetch",
    "missing error handling for network and http failures",
    "missing error handling on network requests",
    "missing error handling for network requests",
    "missing network error handling",
  ],
};

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function matchesExpectedIssue(
  expected: string,
  finding: Finding,
): boolean {
  const text = normalize(
    [
      finding.title,
      finding.category,
      finding.explanation,
      finding.evidence,
    ].join(" "),
  );

  const alternatives = issueKeywords[normalize(expected)] ?? [
    normalize(expected),
  ];

  return alternatives.some((keyword) => text.includes(normalize(keyword)));
}
