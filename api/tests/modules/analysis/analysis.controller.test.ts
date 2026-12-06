import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Response } from "express";
import type { AuthenticatedRequest } from "../../../src/middleware/auth.js";

const {
  jobCreateMock,
  jobFindManyMock,
  jobFindFirstMock,
  analysisFindManyMock,
  queryRawMock,
  transactionMock,
  notificationUpsertMock,
} = vi.hoisted(() => ({
  jobCreateMock: vi.fn(),
  jobFindManyMock: vi.fn(),
  jobFindFirstMock: vi.fn(),
  analysisFindManyMock: vi.fn(),
  queryRawMock: vi.fn(),
  transactionMock: vi.fn(),
  notificationUpsertMock: vi.fn(),
}));

vi.mock("../../../src/config/database.js", () => ({
  prisma: {
    $transaction: transactionMock,
    analysisJob: {
      create: jobCreateMock,
      findMany: jobFindManyMock,
      findFirst: jobFindFirstMock,
    },
    analysis: {
      findMany: analysisFindManyMock,
    },
  },
}));

import {
  analyzeRepositoryController,
  getAnalysisJobsController,
  getAnalysisJobByIdController,
  getSecurityOverviewController,
} from "../../../src/modules/analysis/analysis.controller.js";

function createMockResponse() {
  const status = vi.fn().mockReturnThis();
  const json = vi.fn().mockReturnThis();

  return {
    res: {
      status,
      json,
    } as unknown as Response,
    status,
    json,
  };
}

function createAuthenticatedRequest(
  overrides: Record<string, unknown> = {},
): AuthenticatedRequest {
  return {
    userId: "test-user-123",
    body: {
      repositoryUrl: "https://github.com/expressjs/express",
    },
    params: {},
    ...overrides,
  } as AuthenticatedRequest;
}

describe("Analysis Controller", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    analysisFindManyMock.mockResolvedValue([]);

    queryRawMock.mockResolvedValue([]);

    notificationUpsertMock.mockResolvedValue({});

    transactionMock.mockImplementation(async (callback) =>
      callback({
        $queryRaw: queryRawMock,
        analysisJob: {
          findMany: jobFindManyMock,
          create: jobCreateMock,
        },
        notification: {
          upsert: notificationUpsertMock,
        },
      }),
    );

    jobCreateMock.mockResolvedValue({
      id: "job-123",
      repositoryUrl: "https://github.com/expressjs/express",
      status: "PENDING",
      progress: 0,
      currentStep: "Waiting in queue",
      createdAt: new Date("2026-12-05T12:00:00.000Z"),
    });

    jobFindManyMock.mockResolvedValue([]);
    jobFindFirstMock.mockResolvedValue(null);
  });

  it("should reject invalid repository URLs with 400", async () => {
    const mock = createMockResponse();

    await analyzeRepositoryController(
      createAuthenticatedRequest({
        body: {
          repositoryUrl: "https://evil.com/owner/repo",
        },
      }),
      mock.res,
    );

    expect(mock.status).toHaveBeenCalledWith(400);
    expect(jobCreateMock).not.toHaveBeenCalled();
  });

  it("should reject unauthenticated requests with 401", async () => {
    const mock = createMockResponse();

    await analyzeRepositoryController(
      createAuthenticatedRequest({
        userId: undefined,
      }),
      mock.res,
    );

    expect(mock.status).toHaveBeenCalledWith(401);
    expect(jobCreateMock).not.toHaveBeenCalled();
  });

  it("should allow re-analysis when previous jobs are completed or failed", async () => {
    // Completed and failed jobs are excluded by the active-job query.
    jobFindManyMock.mockResolvedValue([]);

    const mock = createMockResponse();

    await analyzeRepositoryController(createAuthenticatedRequest(), mock.res);

    expect(mock.status).toHaveBeenCalledWith(202);
    expect(jobCreateMock).toHaveBeenCalledOnce();

    expect(jobFindManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          userId: "test-user-123",
          status: {
            in: ["PENDING", "RUNNING"],
          },
        },
      }),
    );
  });

  it("should create a pending analysis job and return 202", async () => {
    const mock = createMockResponse();

    await analyzeRepositoryController(createAuthenticatedRequest(), mock.res);

    expect(jobCreateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          userId: "test-user-123",
          repositoryUrl: "https://github.com/expressjs/express",
          currentStep: "Waiting in queue",
        },
      }),
    );

    expect(transactionMock).toHaveBeenCalledOnce();
    expect(queryRawMock).toHaveBeenCalledOnce();

    expect(jobFindManyMock).toHaveBeenCalledWith({
      where: {
        userId: "test-user-123",
        status: {
          in: ["PENDING", "RUNNING"],
        },
      },
      select: {
        id: true,
        repositoryUrl: true,
      },
    });
  });

  it("should reject a duplicate active repository analysis with 409", async () => {
    jobFindManyMock.mockResolvedValue([
      {
        id: "existing-job-123",
        repositoryUrl: "https://github.com/expressjs/express.git",
      },
    ]);

    const mock = createMockResponse();

    await analyzeRepositoryController(
      createAuthenticatedRequest({
        body: {
          repositoryUrl: "https://github.com/expressjs/express",
        },
      }),
      mock.res,
    );

    expect(mock.status).toHaveBeenCalledWith(409);

    expect(mock.json).toHaveBeenCalledWith({
      success: false,
      message:
        "You're already analyzing this repository. Please wait until the current analysis is complete.",
    });

    expect(jobCreateMock).not.toHaveBeenCalled();
  });

  it("should reject users who already have three active jobs", async () => {
    jobFindManyMock.mockResolvedValue([
      { id: "job-1", repositoryUrl: "https://github.com/user/repo1" },
      { id: "job-2", repositoryUrl: "https://github.com/user/repo2" },
      { id: "job-3", repositoryUrl: "https://github.com/user/repo3" },
    ]);

    const mock = createMockResponse();

    await analyzeRepositoryController(createAuthenticatedRequest(), mock.res);

    expect(mock.status).toHaveBeenCalledWith(429);
    expect(jobCreateMock).not.toHaveBeenCalled();
  });

  it("should hide internal database errors from the client", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    jobCreateMock.mockRejectedValue(
      new Error("Database password leaked: secret123"),
    );

    const mock = createMockResponse();

    await analyzeRepositoryController(createAuthenticatedRequest(), mock.res);

    expect(mock.status).toHaveBeenCalledWith(500);

    const responseBody = mock.json.mock.calls[0][0];

    expect(responseBody.message).toBe("Failed to queue repository analysis.");

    expect(JSON.stringify(responseBody)).not.toContain("secret123");

    errorSpy.mockRestore();
  });

  it("should retrieve the authenticated user's analysis jobs", async () => {
    jobFindManyMock.mockResolvedValue([
      {
        id: "job-123",
        status: "RUNNING",
        progress: 45,
      },
    ]);

    const mock = createMockResponse();

    await getAnalysisJobsController(createAuthenticatedRequest(), mock.res);

    expect(jobFindManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          userId: "test-user-123",
        },
        take: 10,
      }),
    );

    expect(mock.status).toHaveBeenCalledWith(200);
    expect(mock.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        data: expect.arrayContaining([
          expect.objectContaining({
            id: "job-123",
            status: "RUNNING",
          }),
        ]),
      }),
    );
  });

  it("should retrieve an individual job belonging to the authenticated user", async () => {
    jobFindFirstMock.mockResolvedValue({
      id: "job-123",
      status: "COMPLETED",
      progress: 100,
      analysisId: "analysis-123",
    });

    const mock = createMockResponse();

    await getAnalysisJobByIdController(
      createAuthenticatedRequest({
        params: {
          id: "job-123",
        },
      }),
      mock.res,
    );

    expect(jobFindFirstMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: "job-123",
          userId: "test-user-123",
        },
      }),
    );

    expect(mock.status).toHaveBeenCalledWith(200);
  });

  it("should return 404 when the requested job does not exist", async () => {
    const mock = createMockResponse();

    await getAnalysisJobByIdController(
      createAuthenticatedRequest({
        params: {
          id: "missing-job",
        },
      }),
      mock.res,
    );

    expect(mock.status).toHaveBeenCalledWith(404);
  });

  it("should retrieve only security findings for the authenticated user", async () => {
    analysisFindManyMock.mockResolvedValue([
      {
        id: "analysis-123",
        repositoryName: "express",
        repositoryUrl: "https://github.com/expressjs/express",
        createdAt: new Date("2026-12-05T12:00:00.000Z"),
        report: {
          analysis: {
            findings: [
              {
                title: "SQL injection",
                severity: "critical",
                detectedBy: ["Security Agent"],
              },
              {
                title: "Code quality issue",
                severity: "low",
                detectedBy: ["Code Quality Agent"],
              },
            ],
          },
        },
      },
    ]);

    const mock = createMockResponse();

    await getSecurityOverviewController(createAuthenticatedRequest(), mock.res);

    expect(analysisFindManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: "test-user-123" },
        take: 20,
        orderBy: { createdAt: "desc" },
      }),
    );

    expect(mock.status).toHaveBeenCalledWith(200);
    expect(mock.json).toHaveBeenCalledWith({
      success: true,
      data: [
        expect.objectContaining({
          id: "analysis-123",
          findings: [
            expect.objectContaining({
              title: "SQL injection",
            }),
          ],
        }),
      ],
    });
  });

  it("should return an empty security overview when no analyses exist", async () => {
    const mock = createMockResponse();

    await getSecurityOverviewController(createAuthenticatedRequest(), mock.res);

    expect(mock.status).toHaveBeenCalledWith(200);
    expect(mock.json).toHaveBeenCalledWith({
      success: true,
      data: [],
    });
  });

  it("should reject unauthenticated security overview requests", async () => {
    const mock = createMockResponse();

    await getSecurityOverviewController(
      createAuthenticatedRequest({ userId: undefined }),
      mock.res,
    );

    expect(mock.status).toHaveBeenCalledWith(401);
    expect(analysisFindManyMock).not.toHaveBeenCalled();
  });

  it("should handle security overview database errors", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    analysisFindManyMock.mockRejectedValue(new Error("Database unavailable"));

    const mock = createMockResponse();

    await getSecurityOverviewController(createAuthenticatedRequest(), mock.res);

    expect(mock.status).toHaveBeenCalledWith(500);
    expect(mock.json).toHaveBeenCalledWith({
      success: false,
      message: "Failed to retrieve security overview.",
    });

    errorSpy.mockRestore();
  });
});
