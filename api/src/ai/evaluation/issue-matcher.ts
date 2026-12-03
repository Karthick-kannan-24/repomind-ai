
import type { AgentResponse } from "../ai.schemas.js";

type Finding = AgentResponse["findings"][number];

const issueKeywords: Record<string, string[]> = {
  "sql injection": [
    "sql injection",
    "sql inject",
  ],

  "hardcoded credential": [
    "hardcoded credential",
    "hardcoded credentials",
    "hardcoded database credential",
    "hardcoded database credentials",
    "hardcoded database password",
    "hardcoded password",
    "hardcoded secret",
  ],

  "n+1 query": [
    "n 1 query",
    "n 1 query pattern",
  ],

  "separation of concerns": [
    "separation of concerns",
    "business logic in route",
    "database queries handled directly in route",
    "layered separation",
  ],

  "sequential http requests": [
    "sequential http requests",
    "sequential network requests",
    "sequential api calls",
  ],

  "unsafe assumptions about external data structure": [
    "unsafe assumptions about external data structure",
    "unsafe null handling",
    "unsafe property access",
    "missing response validation",
  ],
};

function normalize(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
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

  return alternatives.some((keyword) =>
    text.includes(normalize(keyword)),
  );
}
