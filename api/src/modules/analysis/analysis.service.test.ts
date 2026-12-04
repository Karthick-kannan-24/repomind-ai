
import { describe, it, expect, vi, beforeEach } from "vitest";

const {
  prismaCreateMock,
  scanRepositoryMock,
  generateAnalysisReportMock,
} = vi.hoisted(() => ({
  prismaCreateMock: vi.fn(),
  scanRepositoryMock: vi.fn(),
  generateAnalysisReportMock: vi.fn(),
}));

vi.mock("../../config/database.js", () => ({
  prisma: {
    analysis: {
      create: prismaCreateMock,
    },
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
  });

  it("should return the saved analysis ID and creation date", async () => {
    const result = await analyzeRepository(
      "https://github.com/expressjs/express",
      "test-user-123",
    );

    expect(prismaCreateMock).toHaveBeenCalledTimes(1);

    expect(result.id).toBe("analysis-123");
    expect(result.createdAt).toEqual(
      new Date("2026-12-04T12:00:00.000Z"),
    );

    expect(result.repository.fullName).toBe("expressjs/express");
    expect(result.analysis.status).toBe("completed");
  });
});
