import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Response } from "express";
import type { AuthenticatedRequest } from "../../../src/middleware/auth.js";
import { EventEmitter } from "node:events";

const { analyzeRepositoryMock } = vi.hoisted(() => ({
  analyzeRepositoryMock: vi.fn(),
}));

vi.mock("../../../src/modules/analysis/analysis.service.js", () => ({
  analyzeRepository: analyzeRepositoryMock,
}));

import { analyzeRepositoryController } from "../../../src/modules/analysis/analysis.controller.js";

function createMockResponse() {
  const emitter = new EventEmitter();
  const status = vi.fn().mockReturnThis();
  const json = vi.fn().mockReturnThis();

  const res = Object.assign(emitter, {
    status,
    json,
    headersSent: false,
    writableEnded: false,
    destroyed: false,
  });

  return {
    res: res as unknown as Response,
    status,
    json,
    emitter,
  };
}

function createAuthenticatedRequest(): AuthenticatedRequest {
  return {
    userId: "test-user-123",
    body: {
      repositoryUrl: "https://github.com/expressjs/express",
    },
  } as AuthenticatedRequest;
}

describe("Analysis Controller", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should reject invalid repository URLs with 400", async () => {
    const mock = createMockResponse();

    await analyzeRepositoryController(
      {
        body: {
          repositoryUrl: "https://evil.com/owner/repo",
        },
      } as AuthenticatedRequest,
      mock.res,
    );

    expect(mock.status).toHaveBeenCalledWith(400);
    expect(analyzeRepositoryMock).not.toHaveBeenCalled();
  });

  it("should abort analysis when the client disconnects", async () => {
    let capturedSignal: AbortSignal | undefined;

    analyzeRepositoryMock.mockImplementation(
      (_url: string, _userId: string, signal: AbortSignal) => {
        capturedSignal = signal;

        return new Promise((_, reject) => {
          signal.addEventListener("abort", () => reject(signal.reason), {
            once: true,
          });
        });
      },
    );

    const mock = createMockResponse();

    const requestPromise = analyzeRepositoryController(
      createAuthenticatedRequest(),
      mock.res,
    );

    await Promise.resolve();

    (mock.res as unknown as { destroyed: boolean }).destroyed = true;
    mock.emitter.emit("close");

    await requestPromise;

    expect(capturedSignal).toBeDefined();
    expect(capturedSignal?.aborted).toBe(true);
    expect(mock.status).not.toHaveBeenCalled();
    expect(mock.json).not.toHaveBeenCalled();
  });

  it("should abort analysis when it exceeds the timeout", async () => {
    vi.useFakeTimers();

    let capturedSignal: AbortSignal | undefined;

    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    analyzeRepositoryMock.mockImplementation(
      (_url: string, _userId: string, signal: AbortSignal) => {
        capturedSignal = signal;

        return new Promise((_, reject) => {
          signal.addEventListener("abort", () => reject(signal.reason), {
            once: true,
          });
        });
      },
    );

    const mock = createMockResponse();

    try {
      const requestPromise = analyzeRepositoryController(
        createAuthenticatedRequest(),
        mock.res,
      );

      await vi.advanceTimersByTimeAsync(120_000);
      await requestPromise;

      expect(mock.status).toHaveBeenCalledWith(504);
      expect(capturedSignal).toBeDefined();
      expect(capturedSignal?.aborted).toBe(true);
      expect(capturedSignal?.reason).toMatchObject({
        name: "TimeoutError",
      });
    } finally {
      errorSpy.mockRestore();
      vi.useRealTimers();
    }
  });

  it("should hide internal error details from the client", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    analyzeRepositoryMock.mockRejectedValue(
      new Error("Database password leaked: secret123"),
    );

    const mock = createMockResponse();

    await analyzeRepositoryController(createAuthenticatedRequest(), mock.res);

    expect(mock.status).toHaveBeenCalledWith(500);

    const responseBody = mock.json.mock.calls[0][0];

    expect(responseBody.message).toBe(
      "An unexpected error occurred during analysis.",
    );

    expect(JSON.stringify(responseBody)).not.toContain("secret123");

    errorSpy.mockRestore();
  });

  it("should reject the third concurrent analysis request", async () => {
    let resolveAnalysis!: (value: unknown) => void;

    analyzeRepositoryMock.mockReturnValue(
      new Promise((resolve) => {
        resolveAnalysis = resolve;
      }),
    );

    const first = createMockResponse();
    const second = createMockResponse();
    const third = createMockResponse();

    const firstRequest = analyzeRepositoryController(
      createAuthenticatedRequest(),
      first.res,
    );

    const secondRequest = analyzeRepositoryController(
      createAuthenticatedRequest(),
      second.res,
    );

    await Promise.resolve();

    await analyzeRepositoryController(createAuthenticatedRequest(), third.res);

    expect(third.status).toHaveBeenCalledWith(429);
    expect(analyzeRepositoryMock).toHaveBeenCalledTimes(2);

    resolveAnalysis({ success: true });

    await Promise.all([firstRequest, secondRequest]);
  });
});
