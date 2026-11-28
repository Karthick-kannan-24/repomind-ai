
import "dotenv/config";

import { calculateReportMetrics } from "./report-metrics.js";
import { generateExecutiveSummary } from "./executive-summary.js";
import type { DeduplicatedFinding } from "./finding-deduplicator.js";

const findings: DeduplicatedFinding[] = [
  {
    title: "SQL Injection in Login Endpoint",
    severity: "critical",
    confidence: 1,
    category: "SQL Injection",
    filePath: "src/controllers/auth-controller.ts",
    evidence: "SQL query constructed using string concatenation",
    explanation: "Untrusted username and password values are concatenated into SQL.",
    remediation: "Use parameterized queries or prepared statements.",
    detectedBy: ["Security Agent", "Architecture Agent"],
  },
  {
    title: "Missing Module Imports and Input Validation",
    severity: "high",
    confidence: 1,
    category: "API & Type Safety",
    filePath: "src/server.ts",
    evidence: "getUsers(req.query.ids as string)",
    explanation: "The route lacks proper imports, input validation and error handling.",
    remediation: "Import the service, validate query parameters and implement error handling.",
    detectedBy: ["Security Agent", "Architecture Agent", "Code Quality Agent"],
  },
  {
    title: "Sequential HTTP Requests",
    severity: "high",
    confidence: 1,
    category: "Performance",
    filePath: "src/services/user-service.ts",
    evidence: "Sequential await fetch calls inside a loop",
    explanation: "Network requests execute serially, increasing latency.",
    remediation: "Use controlled concurrency or Promise.all.",
    detectedBy: ["Architecture Agent", "Code Quality Agent"],
  },
  {
    title: "Missing HTTP Response Validation",
    severity: "medium",
    confidence: 0.9,
    category: "Error Handling",
    filePath: "src/services/user-service.ts",
    evidence: "response.json() called without checking response.ok",
    explanation: "HTTP failures are not validated before parsing the response.",
    remediation: "Check response.ok and handle failed responses.",
    detectedBy: ["Code Quality Agent"],
  },
];

async function testExecutiveSummary() {
  console.log("🧠 Testing RepoMind AI Executive Summary...\n");

  const metrics = calculateReportMetrics(findings);

  const summary = await generateExecutiveSummary({
    repositoryName: "repomind-test-project",
    metrics,
    findings,
  });

  console.log("✅ Executive Summary Generated!\n");
  console.log(JSON.stringify(summary, null, 2));

  if (!summary.assessment.trim()) {
    throw new Error("Assessment is missing");
  }

  if (!summary.riskOverview.trim()) {
    throw new Error("Risk overview is missing");
  }

  if (summary.topPriorities.length === 0) {
    throw new Error("Top priorities are missing");
  }

  if (summary.topPriorities.length > 5) {
    throw new Error("Too many priorities returned");
  }

  console.log("\n🎉 Executive Summary test passed!");
}

testExecutiveSummary().catch((error) => {
  console.error("❌ Executive Summary test failed:", error);
  process.exit(1);
});
