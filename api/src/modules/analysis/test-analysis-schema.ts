
import { analysisRequestSchema } from "./analysis.schema.js";

const testCases = [
  "https://github.com/facebook/react",
  "https://github.com/vercel/next.js",
  "http://github.com/facebook/react",
  "https://gitlab.com/user/repo",
  "invalid-url",
];

console.log("🧪 Testing Analysis Request Validation\n");

for (const repositoryUrl of testCases) {
  const result = analysisRequestSchema.safeParse({ repositoryUrl });

  console.log(
    `${result.success ? "✅ VALID" : "❌ INVALID"} → ${repositoryUrl}`
  );
}

console.log("\n✅ Schema validation test completed!");
