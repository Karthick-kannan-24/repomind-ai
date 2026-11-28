import { agentResponseSchema, type AgentResponse } from "./ai.schemas.js";

export function parseAIResponse(rawResponse: string): AgentResponse {
  let cleaned = rawResponse.trim();

  // Remove Markdown JSON code fences if present
  cleaned = cleaned
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  let parsed: unknown;

  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error("AI returned invalid JSON");
  }

  const result = agentResponseSchema.safeParse(parsed);

  if (!result.success) {
    throw new Error(
      `AI response validation failed: ${result.error.issues
        .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
        .join("; ")}`,
    );
  }

  return result.data;
}