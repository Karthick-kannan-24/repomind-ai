import { GoogleGenAI } from "@google/genai";
import type { AIProvider, AIRequest } from "../ai.types.js";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is missing from environment variables");
}

const ai = new GoogleGenAI({
  apiKey,
  httpOptions: {
    timeout: 60_000, // 60 seconds
  },
});

const model = process.env.GEMINI_MODEL || "gemini-3.6-flash";

export class GeminiProvider implements AIProvider {
  async generate(request: AIRequest): Promise<string> {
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
  }
}