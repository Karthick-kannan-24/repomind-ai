
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Response } from "express";
import type { AuthenticatedRequest } from "../../../src/middleware/auth.js";

const { analyzeRepositoryMock } = vi.hoisted(() => ({
  analyzeRepositoryMock: vi.fn(),
}));

vi.mock("../../../src/modules/analysis/analysis.service.js", () => ({
  analyzeRepository: analyzeRepositoryMock,
}));

import { analyzeRepositoryController } from "../../../src/modules/analysis/analysis.controller.js";

function createMockResponse() {
  const status = vi.fn().mockReturnThis();
  const json = vi.fn().mockReturnThis();

  return {
    res: { status, json, headersSent: false } as unknown as Response,
    status,
    json,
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

  it("should hide internal error details from the client", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    analyzeRepositoryMock.mockRejectedValue(
      new Error("Database password leaked: secret123"),
    );

    const mock = createMockResponse();

    await analyzeRepositoryController(
      createAuthenticatedRequest(),
      mock.res,
    );

    expect(mock.status).toHaveBeenCalledWith(500);

    const responseBody = mock.json.mock.calls[0][0];

    expect(responseBody.message).toBe(
      "An unexpected error occurred during analysis.",
    );

    expect(JSON.stringify(responseBody)).not.toContain("secret123");

    errorSpy.mockRestore();
  });

  it("should return 504 when analysis exceeds the timeout", async () => {
    vi.useFakeTimers();

    let resolveAnalysis!: (value: unknown) => void;

    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    analyzeRepositoryMock.mockReturnValue(
      new Promise((resolve) => {
        resolveAnalysis = resolve;
      }),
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
    } finally {
      resolveAnalysis({ success: true });
      await Promise.resolve();

      errorSpy.mockRestore();
      vi.useRealTimers();
    }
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

    await analyzeRepositoryController(
      createAuthenticatedRequest(),
      third.res,
    );

    expect(third.status).toHaveBeenCalledWith(429);
    expect(analyzeRepositoryMock).toHaveBeenCalledTimes(2);

    resolveAnalysis({ success: true });

    await Promise.all([firstRequest, secondRequest]);
  });
});
