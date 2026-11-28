import "dotenv/config";
import { runArchitectureAgent } from "./agents/architecture-agent.js";

async function testArchitectureAgent() {
  const testFiles = [
    {
      path: "src/server.ts",
      content: `
import express from "express";
import { Pool } from "pg";

const app = express();
const db = new Pool();

app.use(express.json());

app.get("/users", async (req, res) => {
  const result = await db.query("SELECT * FROM users");
  res.json(result.rows);
});

app.post("/users", async (req, res) => {
  const { name, email } = req.body;

  const result = await db.query(
    "INSERT INTO users (name, email) VALUES ($1, $2) RETURNING *",
    [name, email]
  );

  res.json(result.rows[0]);
});

app.listen(5000);
`,
    },
    {
      path: "package.json",
      content: `
{
  "name": "architecture-test-app",
  "dependencies": {
    "express": "^5.0.0",
    "pg": "^8.0.0"
  }
}
`,
    },
  ];

  try {
    console.log("🏗️ Running Architecture Agent...\n");

    const result = await runArchitectureAgent({
      repositoryName: "architecture-test-app",
      files: testFiles,
    });

    console.log("✅ Architecture Agent completed!\n");
    console.log(JSON.stringify(result, null, 2));

    console.log("\n📊 Findings:", result.findings.length);

    for (const finding of result.findings) {
      console.log(`\n[${finding.severity.toUpperCase()}] ${finding.title}`);
      console.log("Category:", finding.category);
      console.log("File:", finding.filePath);
      console.log("Confidence:", finding.confidence);
      console.log("Evidence:", finding.evidence);
      console.log("Explanation:", finding.explanation);
      console.log("Recommendation:", finding.remediation);
    }

    console.log("\n💡 Recommendations:");

    for (const recommendation of result.recommendations) {
      console.log(`- ${recommendation}`);
    }
  } catch (error) {
    console.error("❌ Architecture Agent failed:", error);
  }
}

testArchitectureAgent();