
import "dotenv/config";
import { runAnalysisAgents } from "./agents/agent-orchestrator.js";

const mockRepository = {
  repositoryName: "repomind-test-project",
  files: [
    {
      path: "src/services/user-service.ts",
      content: `
        export async function getUsers(userIds: number[]) {
          const users = [];

          for (const id of userIds) {
            const response = await fetch(
              "https://api.example.com/users/" + id
            );
            const user = await response.json();
            users.push(user);
          }

          return users;
        }

        export async function getActiveUsers(userIds: number[]) {
          const users = [];

          for (const id of userIds) {
            const response = await fetch(
              "https://api.example.com/users/" + id
            );
            const user = await response.json();
            users.push(user);
          }

          return users.filter((user) => user.active);
        }
      `,
    },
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
      path: "src/server.ts",
      content: `
        import express from "express";

        const app = express();

        app.get("/users", async (req, res) => {
          const users = await getUsers(req.query.ids as string);
          res.json(users);
        });

        app.listen(5000);
      `,
    },
  ],
};

async function main() {
  console.log("🚀 Running RepoMind Multi-Agent Orchestrator...\n");

  try {
    const report = await runAnalysisAgents(mockRepository);

    console.log("\n✅ Multi-Agent Analysis Completed!\n");
    console.log(JSON.stringify(report, null, 2));

    console.log("\n📊 Summary");
    console.log("Agents completed:", report.completedAgents);
    console.log("Agents failed:", report.failedAgents);
    console.log("Total findings:", report.findings.length);
    console.log("Recommendations:", report.recommendations.length);
    console.log("Execution time:", report.totalDurationMs, "ms");
  } catch (error) {
    console.error("❌ Orchestrator test failed:", error);
  }
}

main();
