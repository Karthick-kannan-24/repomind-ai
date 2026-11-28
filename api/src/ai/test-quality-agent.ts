import "dotenv/config";
import { runQualityAgent } from "./agents/quality-agent.js";

async function testQualityAgent() {
  const testFiles = [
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

    if (user.active === true) {
      users.push(user);
    }
  }

  return users;
}
`,
    },
  ];

  try {
    console.log("⚡ Running Code Quality Agent...\n");

    const result = await runQualityAgent({
      repositoryName: "quality-agent-test",
      files: testFiles,
    });

    console.log("✅ Code Quality Agent completed!\n");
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
    console.error("❌ Code Quality Agent failed:", error);
  }
}

testQualityAgent();