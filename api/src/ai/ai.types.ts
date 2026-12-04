export interface AIRequest {
  systemInstruction: string;
  prompt: string;
  temperature?: number;
  maxOutputTokens?: number;
  responseSchema?: Record<string, unknown>;
  signal?: AbortSignal;
}

export interface AIProvider {
  generate(request: AIRequest): Promise<string>;
}