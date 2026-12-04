
import { beforeEach, describe, expect, it, vi } from "vitest";

const { generateContent } = vi.hoisted(() => {
  process.env.GEMINI_API_KEY = "test-api-key";

  return {
    generateContent: vi.fn(),
  };
});

vi.mock("@google/genai", () => ({
  GoogleGenAI: class {
    models = { generateContent };

    constructor(_options: unknown) {}
  },
}));

import { GeminiProvider } from "./gemini.provider.js";

describe("GeminiProvider cancellation", () => {
  let provider: GeminiProvider;

  beforeEach(() => {
    vi.clearAllMocks();
    provider = new GeminiProvider();
  });

  it("does not send a request when the signal is already aborted", async () => {
    const controller = new AbortController();
    const reason = new Error("Analysis cancelled");

    controller.abort(reason);

    await expect(
      provider.generate({
        systemInstruction: "Test",
        prompt: "Test prompt",
        signal: controller.signal,
      }),
    ).rejects.toBe(reason);

    expect(generateContent).not.toHaveBeenCalled();
  });

  it("passes the abort signal to Gemini", async () => {
    generateContent.mockResolvedValue({
      text: "Analysis completed",
    });

    const controller = new AbortController();

    const result = await provider.generate({
      systemInstruction: "Test",
      prompt: "Test prompt",
      signal: controller.signal,
    });

    expect(result).toBe("Analysis completed");

    expect(generateContent).toHaveBeenCalledWith(
      expect.objectContaining({
        config: expect.objectContaining({
          abortSignal: controller.signal,
        }),
      }),
    );
  });

  it("does not retry when cancellation happens during a request", async () => {
    const controller = new AbortController();
    const reason = new Error("Analysis cancelled");

    generateContent.mockImplementationOnce(async () => {
      controller.abort(reason);
      throw new Error("503 Service Unavailable");
    });

    await expect(
      provider.generate({
        systemInstruction: "Test",
        prompt: "Test prompt",
        signal: controller.signal,
      }),
    ).rejects.toBe(reason);

    expect(generateContent).toHaveBeenCalledTimes(1);
  });
});
