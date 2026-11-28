import { calculateReportMetrics } from "./report-metrics.js";
import type { DeduplicatedFinding } from "./finding-deduplicator.js";

const mockFindings = [
  {
    title: "SQL Injection",
    severity: "critical",
    confidence: 1,
  },
  {
    title: "Missing Input Validation",
    severity: "high",
    confidence: 0.9,
  },
  {
    title: "Sequential HTTP Requests",
    severity: "medium",
    confidence: 0.95,
  },
  {
    title: "Missing HTTP Response Validation",
    severity: "low",
    confidence: 0.85,
  },
].map((finding) => ({
  ...finding,
  category: "Test",
  filePath: "src/test.ts",
  evidence: "Test evidence",
  explanation: "Test explanation",
  remediation: "Test remediation",
  detectedBy: ["Test Agent"],
})) as DeduplicatedFinding[];

const metrics = calculateReportMetrics(mockFindings);

console.log("📊 RepoMind Report Metrics Test");
console.log(JSON.stringify(metrics, null, 2));

if (metrics.totalFindings !== 4) {
  throw new Error("Total findings calculation failed");
}

if (metrics.riskScore !== 61) {
  throw new Error(`Risk score failed. Expected 61, got ${metrics.riskScore}`);
}

if (metrics.healthScore !== 39) {
  throw new Error("Health score calculation failed");
}

if (metrics.averageConfidence !== 0.93) {
  throw new Error("Average confidence calculation failed");
}

console.log("\n✅ Report metrics test passed!");