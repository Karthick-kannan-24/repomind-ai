import type { AIProvider, AIRequest } from "./ai.types.js";
import { GeminiProvider } from "./providers/gemini.provider.js";

const provider: AIProvider = new GeminiProvider();

export async function generateAI(request: AIRequest): Promise<string> {
  return provider.generate(request);
}