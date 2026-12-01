
import "dotenv/config";
import { generateAnalysisReport } from "./analysis-report.js";

const input = {
  repositoryName: "repomind-test-project",
  files: [
    {
      path: "src/controllers/auth-controller.ts",
      content: `
        export async function login(username: string, password: string) {
          const query =
            "SELECT * FROM users WHERE username = '" +
            username +
            "' AND password = '" +
            password +
            "'";
          return db.query(query);
        }
        `,
    },
    {
      path: "src/services/user-service.ts",
      content: `
      export async function getUsers(userIds: number[]) {
        const users = [];

        for (const id of userIds) {
          const response = await fetch("https://api.example.com/users/" + id);
          const user = await response.json();
          users.push(user);
        }

        return users;
      }

export async function getActiveUsers(userIds: number[]) {
  const users = [];

  for (const id of userIds) {
    const response = await fetch("https://api.example.com/users/" + id);
    const user = await response.json();
    users.push(user);
  }

  return users.filter((user) => user.active);
}
`,
    },
    {
      path: "src/server.ts",
      content: `
import express from "express";

const app = express();

app.get("/users", async (req, res) => {
  const users = await getUsers(req.query.ids as string);
  res.json(users);
});

app.listen(3000);
`,
    },
  ],
};

async function main() {
  console.log("🚀 Running RepoMind Unified Analysis Report...\n");

  const report = await generateAnalysisReport(input);

  console.log("\n📊 UNIFIED ANALYSIS REPORT\n");
  console.log(JSON.stringify(report, null, 2));

  console.log("\n📈 FINAL SUMMARY");
  console.log("Repository:", report.repositoryName);
  console.log("Agents completed:", report.completedAgents);
  console.log("Agents failed:", report.failedAgents);
  console.log("Report status:", report.status);
  console.log("Findings:", report.metrics?.totalFindings ?? "N/A");
  console.log("Risk score:", report.metrics?.riskScore ?? "N/A");
  console.log("Health score:", report.metrics?.healthScore ?? "N/A");
  console.log("Recommendations:", report.recommendations.length);
  console.log("Executive summary:", report.executiveSummary ? "Generated" : "Failed");
  console.log("Duration:", report.totalDurationMs, "ms");

  if (report.completedAgents === 0) {
    throw new Error("All analysis agents failed.");
  }

  if (!report.metrics || report.findings.length !== report.metrics.totalFindings) {
    throw new Error("Report metrics and findings are inconsistent.");
  }

  if (!report.executiveSummary && !report.summaryError) {
    throw new Error("Summary failure was not captured.");
  }

  console.log("\n✅ Unified Analysis Report test completed!");
}

main().catch((error) => {
  console.error("\n❌ Analysis Report test failed:", error);
  process.exit(1);
});
