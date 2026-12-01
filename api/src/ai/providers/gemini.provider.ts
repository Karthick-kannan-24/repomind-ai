
import { GoogleGenAI } from "@google/genai";
import type { AIProvider, AIRequest } from "../ai.types.js";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is missing from environment variables");
}

const REQUEST_TIMEOUT_MS = 25_000;
const MAX_RETRIES = 0;
const RETRY_DELAY_MS = 1_000;

const ai = new GoogleGenAI({
  apiKey,
  httpOptions: {
    timeout: REQUEST_TIMEOUT_MS,
  },
});

const model = process.env.GEMINI_MODEL || "gemini-3.6-flash";

function isRetryableError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);

  return (
    message.includes('"code":503') ||
    message.includes("503") ||
    message.includes("UNAVAILABLE")
  );
}

function isQuotaError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);

  return (
    message.includes("429") ||
    message.includes("RESOURCE_EXHAUSTED") ||
    message.toLowerCase().includes("rate limit")
  );
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class GeminiProvider implements AIProvider {
  async generate(request: AIRequest): Promise<string> {
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: request.prompt,
          config: {
            systemInstruction: request.systemInstruction,
            temperature: request.temperature ?? 0.2,
            maxOutputTokens: request.maxOutputTokens ?? 4096,
            ...(request.responseSchema
              ? {
                  responseMimeType: "application/json",
                  responseSchema: request.responseSchema,
                }
              : {}),
          },
        });

        const text = response.text;

        if (!text) {
          throw new Error("Gemini returned an empty response");
        }

        return text;
      } catch (error) {
        if (isQuotaError(error)) {
          throw new Error(
            "Gemini free-tier quota exceeded. Please wait and try again later.",
          );
        }

        const shouldRetry =
          attempt < MAX_RETRIES && isRetryableError(error);

        if (!shouldRetry) {
          throw error;
        }

        console.warn(
          `Gemini temporarily unavailable. Retrying (${attempt + 1}/${MAX_RETRIES})...`,
        );

        await delay(RETRY_DELAY_MS);
      }
    }

    throw new Error("Gemini request failed after retries");
  }
}
