import type { Request, Response } from "express";
import { analysisRequestSchema } from "./analysis.schema.js";
import { analyzeRepository } from "./analysis.service.js";
import type { AuthenticatedRequest } from "../../middleware/auth.js";
import { prisma } from "../../config/database.js";
import type { DeduplicatedFinding } from "../../ai/finding-deduplicator.js";
import { repositoryUrlSchema } from "../repository/repository.schema.js";
import { createNotification } from "../notifications/notification.service.js";

const MAX_CONCURRENT_ANALYSES = 2;
const ANALYSIS_TIMEOUT_MS = 120_000;

function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  onTimeout: (error: Error) => void,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;

  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      const error = new Error("Repository analysis timed out");
      error.name = "TimeoutError";

      onTimeout(error);
      reject(error);
    }, timeoutMs);
  });

  return Promise.race([promise, timeoutPromise]).finally(() => {
    clearTimeout(timer);
  });
}

function getErrorStatus(error: unknown): number | undefined {
  if (typeof error !== "object" || error === null) {
    return undefined;
  }

  const err = error as {
    status?: number;
    statusCode?: number;
    code?: number | string;
  };

  return err.status ?? err.statusCode;
}

function isTimeoutError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }

  return (
    error.name === "TimeoutError" ||
    error.name === "AbortError" ||
    error.message.toLowerCase().includes("timeout")
  );
}

function getSafeErrorResponse(error: unknown) {
  if (isTimeoutError(error)) {
    return {
      status: 504,
      message: "Repository analysis timed out. Please try again.",
    };
  }

  const errorStatus = getErrorStatus(error);

  if (errorStatus === 404) {
    return {
      status: 404,
      message: "Repository not found or inaccessible.",
    };
  }

  if (errorStatus === 429) {
    return {
      status: 429,
      message: "Rate limit exceeded. Please try again later.",
    };
  }

  if (errorStatus === 503 || errorStatus === 502) {
    return {
      status: 503,
      message: "AI analysis service is temporarily unavailable.",
    };
  }

  return {
    status: 500,
    message: "An unexpected error occurred during analysis.",
  };
}

const MAX_ACTIVE_JOBS_PER_USER = 3;

function getRepositoryKey(repositoryUrl: string): string | null {
  try {
    const parsed = repositoryUrlSchema.parse({ url: repositoryUrl });

    return `${parsed.url.owner}/${parsed.url.repo}`.toLowerCase();
  } catch {
    return null;
  }
}

export async function analyzeRepositoryController(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  const validation = analysisRequestSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid analysis request",
      errors: validation.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  if (!req.userId) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  try {
    const repositoryKey = getRepositoryKey(validation.data.repositoryUrl);

    if (!repositoryKey) {
      res.status(400).json({
        success: false,
        message: "Invalid GitHub repository URL.",
      });
      return;
    }

    const result = await prisma.$transaction(async (tx) => {
      // Prevent simultaneous requests for the same user and repository.
      await tx.$queryRaw`
          SELECT pg_advisory_xact_lock(
            hashtext(${req.userId}),
            hashtext(${repositoryKey})
          ) IS NULL AS locked
        `;

      const activeJobs = await tx.analysisJob.findMany({
        where: {
          userId: req.userId,
          status: {
            in: ["PENDING", "RUNNING"],
          },
        },
        select: {
          id: true,
          repositoryUrl: true,
        },
      });

      const duplicateJob = activeJobs.find(
        (job) => getRepositoryKey(job.repositoryUrl) === repositoryKey,
      );

      if (duplicateJob) {
        return { type: "duplicate" as const };
      }

      if (activeJobs.length >= MAX_ACTIVE_JOBS_PER_USER) {
        return { type: "limit" as const };
      }

      const job = await tx.analysisJob.create({
        data: {
          userId: req.userId!,
          repositoryUrl: validation.data.repositoryUrl,
          currentStep: "Waiting in queue",
        },
        select: {
          id: true,
          repositoryUrl: true,
          status: true,
          progress: true,
          currentStep: true,
          createdAt: true,
        },
      });

      const repositoryName = new URL(job.repositoryUrl).pathname
        .replace(/\.git$/, "")
        .replace(/^\/|\/$/g, "");

      await createNotification(tx, {
        userId: req.userId!,
        jobId: job.id,
        type: "QUEUED",
        title: "Analysis queued",
        message: `${repositoryName} has been added to your analysis queue.`,
      });

      return { type: "created" as const, job };
    });

    if (result.type === "duplicate") {
      res.status(409).json({
        success: false,
        message:
          "You're already analyzing this repository. Please wait until the current analysis is complete.",
      });
      return;
    }

    if (result.type === "limit") {
      res.status(429).json({
        success: false,
        message:
          "You already have 3 active analysis jobs. Please wait for one to finish.",
      });
      return;
    }

    console.log("[Analysis] Job queued:", result.job.id);

    res.status(202).json({
      success: true,
      message: "Repository analysis queued successfully",
      data: result.job,
    });
  } catch (error) {
    console.error("Analysis job creation error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to queue repository analysis.",
    });
  }
}

export async function getAnalysisJobsController(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  if (!req.userId) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  try {
    const jobs = await prisma.analysisJob.findMany({
      where: {
        userId: req.userId,
      },
      select: {
        id: true,
        repositoryUrl: true,
        repositoryName: true,
        status: true,
        progress: true,
        currentStep: true,
        errorMessage: true,
        analysisId: true,
        createdAt: true,
        updatedAt: true,
        startedAt: true,
        completedAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 10,
    });

    res.status(200).json({
      success: true,
      data: jobs,
    });
  } catch (error) {
    console.error("Analysis jobs retrieval error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve analysis jobs.",
    });
  }
}

export async function getAnalysisJobByIdController(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  if (!req.userId) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  const { id } = req.params;

  if (typeof id !== "string" || !id.trim()) {
    res.status(400).json({
      success: false,
      message: "Invalid job ID.",
    });
    return;
  }

  try {
    const job = await prisma.analysisJob.findFirst({
      where: {
        id,
        userId: req.userId,
      },
      select: {
        id: true,
        repositoryUrl: true,
        repositoryName: true,
        status: true,
        progress: true,
        currentStep: true,
        errorMessage: true,
        analysisId: true,
        createdAt: true,
        updatedAt: true,
        startedAt: true,
        completedAt: true,
      },
    });

    if (!job) {
      res.status(404).json({
        success: false,
        message: "Analysis job not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: job,
    });
  } catch (error) {
    console.error("Analysis job retrieval error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve analysis job.",
    });
  }
}

export async function getSecurityOverviewController(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  if (!req.userId) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  try {
    const analyses = await prisma.analysis.findMany({
      where: {
        userId: req.userId,
      },
      select: {
        id: true,
        repositoryName: true,
        repositoryUrl: true,
        createdAt: true,
        report: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 20,
    });

    const reports = analyses.map((analysis) => {
      const report = analysis.report as {
        analysis?: {
          findings?: DeduplicatedFinding[];
        };
      };

      const findings = Array.isArray(report.analysis?.findings)
        ? report.analysis.findings.filter((finding) =>
            finding.detectedBy.includes("Security Agent"),
          )
        : [];

      return {
        id: analysis.id,
        repositoryName: analysis.repositoryName,
        repositoryUrl: analysis.repositoryUrl,
        createdAt: analysis.createdAt,
        findings,
      };
    });

    res.status(200).json({
      success: true,
      data: reports,
    });
  } catch (error) {
    console.error("Security overview error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve security overview.",
    });
  }
}

export async function getAnalysisHistoryController(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  if (!req.userId) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  try {
    const analyses = await prisma.analysis.findMany({
      where: {
        userId: req.userId,
      },
      select: {
        id: true,
        repositoryName: true,
        repositoryUrl: true,
        status: true,
        healthScore: true,
        totalFindings: true,
        createdAt: true,
        report: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 20,
    });

    const data = analyses.map((analysis) => {
      const report = analysis.report as unknown as {
        analysis?: {
          findings?: Array<{ severity?: string }>;
        };
      };

      const severityDistribution = {
        critical: 0,
        high: 0,
        medium: 0,
        low: 0,
        info: 0,
      };

      for (const finding of report.analysis?.findings ?? []) {
        const severity = finding.severity?.toLowerCase();

        if (
          severity &&
          Object.prototype.hasOwnProperty.call(severityDistribution, severity)
        ) {
          severityDistribution[severity as keyof typeof severityDistribution]++;
        }
      }

      return {
        id: analysis.id,
        repositoryName: analysis.repositoryName,
        repositoryUrl: analysis.repositoryUrl,
        status: analysis.status,
        healthScore: analysis.healthScore,
        totalFindings: analysis.totalFindings,
        createdAt: analysis.createdAt,
        severityDistribution,
      };
    });

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Analysis history error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve analysis history.",
    });
  }
}

export async function getAnalysisByIdController(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  if (!req.userId) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  const { id } = req.params;

  if (typeof id !== "string" || !id.trim()) {
    res.status(400).json({
      success: false,
      message: "Invalid analysis ID.",
    });
    return;
  }

  try {
    const analysis = await prisma.analysis.findFirst({
      where: {
        id,
        userId: req.userId,
      },
    });

    if (!analysis) {
      res.status(404).json({
        success: false,
        message: "Analysis report not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        id: analysis.id,
        createdAt: analysis.createdAt,
        ...(analysis.report as object),
      },
    });
  } catch (error) {
    console.error("Analysis retrieval error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve analysis report.",
    });
  }
}
