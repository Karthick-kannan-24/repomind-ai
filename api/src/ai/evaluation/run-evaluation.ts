import "dotenv/config";

import { writeFile } from "node:fs/promises";

import { runSecurityAgent } from "../agents/security-agent.js";
import { runArchitectureAgent } from "../agents/architecture-agent.js";
import { runQualityAgent } from "../agents/quality-agent.js";

import { evaluationDataset } from "./dataset.js";

import type { AgentResponse } from "../ai.schemas.js";

import { matchesExpectedIssue } from "./issue-matcher.js";

const agentRunners = {
  "Security Agent": runSecurityAgent,
  "Architecture Agent": runArchitectureAgent,
  "Code Quality Agent": runQualityAgent,
};

type Finding = AgentResponse["findings"][number];

interface EvaluationResult {
  id: string;
  agent: string;
  description: string;
  status: "passed" | "failed" | "error";
  expected: string[];
  detected: string[];
  matched: string[];
  unmatched: string[];
  unreviewedFindings: string[];
  accepted: string[];
  error?: string;
}

function matchFindings(
  expectedIssues: string[],
  findings: Finding[],
  acceptedIssues: string[] = [],
): {
  matched: string[];
  unmatched: string[];
  accepted: string[];
  unreviewedFindings: string[];
} {
  const usedFindingIndexes = new Set<number>();

  const matched: string[] = [];
  const unmatched: string[] = [];
  const accepted: string[] = [];

  for (const expected of expectedIssues) {
    const findingIndex = findings.findIndex(
      (finding, index) =>
        !usedFindingIndexes.has(index) &&
        matchesExpectedIssue(expected, finding),
    );

    if (findingIndex === -1) {
      unmatched.push(expected);
      continue;
    }

    usedFindingIndexes.add(findingIndex);
    matched.push(expected);
  }

  for (const acceptedIssue of acceptedIssues) {
    const findingIndex = findings.findIndex(
      (finding, index) =>
        !usedFindingIndexes.has(index) &&
        matchesExpectedIssue(acceptedIssue, finding),
    );

    if (findingIndex === -1) continue;

    usedFindingIndexes.add(findingIndex);
    accepted.push(acceptedIssue);
  }

  const unreviewedFindings = findings
    .filter((_, index) => !usedFindingIndexes.has(index))
    .map((finding) => finding.title);

  return {
    matched,
    unmatched,
    accepted,
    unreviewedFindings,
  };
}

async function runEvaluation(): Promise<void> {
  const results: EvaluationResult[] = [];

  console.log("\n====================================");
  console.log("       REPOMIND AI EVALUATION");
  console.log("====================================\n");

  for (const testCase of evaluationDataset) {
    console.log(`[${testCase.id}] ${testCase.description}`);

    try {
      const runner = agentRunners[testCase.agent];

      const response = await runner({
        repositoryName: `evaluation-${testCase.id.toLowerCase()}`,
        files: testCase.files,
      });

      const detected = response.findings.map((finding) => finding.title);

      const { matched, unmatched, accepted, unreviewedFindings } =
        matchFindings(
          testCase.expectedIssues,
          response.findings,
          testCase.acceptedIssues,
        );

      const status =
        unmatched.length === 0 && unreviewedFindings.length === 0
          ? "passed"
          : "failed";

      results.push({
        id: testCase.id,
        agent: testCase.agent,
        description: testCase.description,
        status,
        expected: testCase.expectedIssues,
        detected,
        matched,
        unmatched,
        unreviewedFindings,
        accepted,
      });

      console.log(`Status: ${status.toUpperCase()}`);
      console.log(`Expected: ${testCase.expectedIssues.length}`);
      console.log(`Detected: ${detected.length}`);
      console.log(`Matched: ${matched.length}`);
      console.log(`Missed: ${unmatched.length}`);
      console.log(`Unreviewed findings: ${unreviewedFindings.length}`);
      console.log(`Accepted: ${accepted.length}`);

      if (unmatched.length > 0) {
        console.log("Missed issues:", unmatched.join(", "));
      }

      if (unreviewedFindings.length > 0) {
        console.log("Needs manual review:", unreviewedFindings.join(", "));
      }

      console.log("");
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);

      results.push({
        id: testCase.id,
        agent: testCase.agent,
        description: testCase.description,
        status: "error",
        expected: testCase.expectedIssues,
        detected: [],
        matched: [],
        unmatched: testCase.expectedIssues,
        unreviewedFindings: [],
        error: message,
        accepted: [],
      });

      console.error(`ERROR: ${message}\n`);
    }
  }

  const successful = results.filter((result) => result.status !== "error");

  const truePositives = successful.reduce(
    (total, result) => total + result.matched.length,
    0,
  );

  const falseNegatives = successful.reduce(
    (total, result) => total + result.unmatched.length,
    0,
  );

  const unreviewedFindings = successful.reduce(
    (total, result) => total + result.unreviewedFindings.length,
    0,
  );

  const executionErrors = results.length - successful.length;

  console.log("\n====================================");
  console.log("          EVALUATION REPORT");
  console.log("====================================");

  console.log(`Total cases: ${results.length}`);
  console.log(`Successful executions: ${successful.length}`);
  console.log(`Execution errors: ${executionErrors}`);
  console.log(`True positives: ${truePositives}`);
  console.log(`False negatives: ${falseNegatives}`);
  console.log(`Unreviewed findings: ${unreviewedFindings}`);

  console.log("\nPrecision, false positives and F1 are not calculated yet.");
  console.log(
    "Unreviewed findings require manual classification before they can be counted as false positives.",
  );

  console.log("\nDetailed results:");
  console.log(JSON.stringify(results, null, 2));

  const report = {
    generatedAt: new Date().toISOString(),
    metrics: {
      totalCases: results.length,
      successfulExecutions: successful.length,
      executionErrors,
      truePositives,
      falseNegatives,
      unreviewedFindings,
    },
    results,
  };

  await writeFile(
    "src/ai/evaluation/latest-report.json",
    JSON.stringify(report, null, 2),
  );

  console.log("\nReport saved to evaluation/latest-report.json");
}

runEvaluation().catch((error) => {
  console.error("Evaluation failed:", error);
  process.exitCode = 1;
});
