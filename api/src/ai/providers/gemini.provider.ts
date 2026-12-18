
import { GoogleGenAI } from "@google/genai";
import type { AIProvider, AIRequest } from "../ai.types.js";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is missing from environment variables");
}

const REQUEST_TIMEOUT_MS = 60_000;
const MAX_RETRIES = 1;
const RETRY_DELAY_MS = 2_000;

const ai = new GoogleGenAI({
  apiKey,
  httpOptions: {
    timeout: REQUEST_TIMEOUT_MS,
  },
});

const model = process.env.GEMINI_MODEL || "gemini-3.6-flash";

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw signal.reason ?? new DOMException("Request aborted", "AbortError");
  }
}

function isRetryableError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);

  return (
    message.includes("503") ||
    message.includes("UNAVAILABLE") ||
    message.includes("504") ||
    message.includes("DEADLINE_EXCEEDED")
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

function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(
        signal.reason ?? new DOMException("Request aborted", "AbortError"),
      );
      return;
    }

    const cleanup = () => {
      clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
    };

    const onAbort = () => {
      cleanup();
      reject(
        signal?.reason ?? new DOMException("Request aborted", "AbortError"),
      );
    };

    const timer = setTimeout(() => {
      cleanup();
      resolve();
    }, ms);

    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

export class GeminiProvider implements AIProvider {
  async generate(request: AIRequest): Promise<string> {
    throwIfAborted(request.signal);

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: request.prompt,
          config: {
            systemInstruction: request.systemInstruction,
            temperature: request.temperature ?? 0.2,
            maxOutputTokens: request.maxOutputTokens ?? 4096,
            ...(request.signal ? { abortSignal: request.signal } : {}),
            ...(request.responseSchema
              ? {
                  responseMimeType: "application/json",
                  responseSchema: request.responseSchema,
                }
              : {}),
          },
        });

        throwIfAborted(request.signal);

        const text = response.text;

        if (!text) {
          throw new Error("Gemini returned an empty response");
        }

        return text;
      } catch (error) {
        throwIfAborted(request.signal);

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

        await delay(RETRY_DELAY_MS, request.signal);
      }
    }

    throw new Error("Gemini request failed after retries");
  }
}
