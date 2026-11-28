import "dotenv/config";
import { runSecurityAgent } from "./agents/security-agent.js";

async function testSecurityAgent() {
  const testFiles = [
    {
      path: "src/routes/user.ts",
      content: `
import express from "express";
import db from "../db";

const router = express.Router();

router.get("/user", async (req, res) => {
  const userId = req.query.id;
  const query = "SELECT * FROM users WHERE id = " + userId;
  const result = await db.query(query);
  res.json(result.rows);
});

export default router;
`,
    },
  ];

  try {
    console.log("🛡️ Running Security Agent...\n");

    const result = await runSecurityAgent({
      repositoryName: "security-agent-test",
      files: testFiles,
    });

    console.log("✅ Security Agent completed!\n");
    console.log(JSON.stringify(result, null, 2));

    console.log("\n📊 Findings:", result.findings.length);

    for (const finding of result.findings) {
      console.log(`\n[${finding.severity.toUpperCase()}] ${finding.title}`);
      console.log("File:", finding.filePath);
      console.log("Confidence:", finding.confidence);
      console.log("Evidence:", finding.evidence);
      console.log("Fix:", finding.remediation);
    }
  } catch (error) {
    console.error("❌ Security Agent failed:", error);
  }
}

testSecurityAgent();