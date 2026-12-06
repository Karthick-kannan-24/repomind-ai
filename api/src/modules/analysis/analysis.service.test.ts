
import { describe, it, expect, vi, beforeEach } from "vitest";

const {
  prismaCreateMock,
  prismaAnalysisJobUpdateMock,
  prismaNotificationUpsertMock,
  prismaTransactionMock,
  scanRepositoryMock,
  generateAnalysisReportMock,
} = vi.hoisted(() => ({
  prismaCreateMock: vi.fn(),
  prismaAnalysisJobUpdateMock: vi.fn(),
  prismaNotificationUpsertMock: vi.fn(),
  prismaTransactionMock: vi.fn(),
  scanRepositoryMock: vi.fn(),
  generateAnalysisReportMock: vi.fn(),
}));

vi.mock("../../config/database.js", () => ({
  prisma: {
    analysis: {
      create: prismaCreateMock,
    },
    analysisJob: {
      update: prismaAnalysisJobUpdateMock,
    },
    $transaction: prismaTransactionMock,
  },
}));

vi.mock("../repository/repository.service.js", () => ({
  scanRepository: scanRepositoryMock,
}));

vi.mock("../../ai/analysis-report.js", () => ({
  generateAnalysisReport: generateAnalysisReportMock,
}));

import { analyzeRepository } from "./analysis.service.js";

describe("Analysis Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    scanRepositoryMock.mockResolvedValue({
      repository: {
        name: "express",
        fullName: "expressjs/express",
        description: "Express framework",
        url: "https://github.com/expressjs/express",
        defaultBranch: "master",
      },
      context: {
        sourceFiles: [],
      },
      stats: {},
      treeTruncated: false,
      techStack: [],
    });

    generateAnalysisReportMock.mockResolvedValue({
      status: "completed",
      metrics: {
        healthScore: 90,
        totalFindings: 2,
      },
    });

    prismaCreateMock.mockResolvedValue({
      id: "analysis-123",
      createdAt: new Date("2026-12-04T12:00:00.000Z"),
    });

    prismaAnalysisJobUpdateMock.mockResolvedValue({});
    prismaNotificationUpsertMock.mockResolvedValue({});

    prismaTransactionMock.mockImplementation(async (callback) => {
      return callback({
        analysis: {
          create: prismaCreateMock,
        },
        analysisJob: {
          update: prismaAnalysisJobUpdateMock,
        },
        notification: {
          upsert: prismaNotificationUpsertMock,
        },
      });
    });
  });

  it("should return the saved analysis ID and creation date", async () => {
    const result = await analyzeRepository(
      "https://github.com/expressjs/express",
      "test-user-123",
      {
        jobId: "job-123",
      },
    );

    expect(prismaTransactionMock).toHaveBeenCalledTimes(1);
    expect(prismaCreateMock).toHaveBeenCalledTimes(1);

    expect(result.id).toBe("analysis-123");
    expect(result.createdAt).toEqual(
      new Date("2026-12-04T12:00:00.000Z"),
    );

    expect(result.repository.fullName).toBe("expressjs/express");
    expect(result.analysis.status).toBe("completed");
  });

  it("should link the saved report to its analysis job", async () => {
    await analyzeRepository(
      "https://github.com/expressjs/express",
      "test-user-123",
      {
        jobId: "job-123",
      },
    );

    expect(prismaCreateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          job: {
            connect: {
              id: "job-123",
            },
          },
        }),
      }),
    );

    expect(prismaAnalysisJobUpdateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: "job-123",
        },
        data: expect.objectContaining({
          status: "COMPLETED",
          progress: 100,
          analysisId: "analysis-123",
        }),
      }),
    );

    expect(prismaNotificationUpsertMock).toHaveBeenCalledOnce();
  });
});
