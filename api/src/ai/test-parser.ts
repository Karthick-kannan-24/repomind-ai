import { parseAIResponse } from "./ai-parser.js";

const mockAIResponse = `
{
  "agent": "Security Agent",
  "summary": "One potential security issue detected.",
  "findings": [
    {
      "title": "Missing input validation",
      "severity": "high",
      "confidence": 0.92,
      "category": "Input Validation",
      "filePath": "src/api/auth.ts",
      "evidence": "req.body is used without validation",
      "explanation": "Unvalidated input may cause unexpected behavior.",
      "remediation": "Validate incoming data using Zod."
    }
  ],
  "recommendations": [
    "Validate request payloads",
    "Add authentication checks"
  ]
}
`;

try {
  const result = parseAIResponse(mockAIResponse);

  console.log("✅ AI response validation passed!");
  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  console.error("❌ Validation failed:", error);
}