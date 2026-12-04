import type { Request, Response } from "express";
import { analysisRequestSchema } from "./analysis.schema.js";
import { analyzeRepository } from "./analysis.service.js";
import type { AuthenticatedRequest } from "../../middleware/auth.js";
import { prisma } from "../../config/database.js";

let activeAnalyses = 0;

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

  // Check authentication before consuming a concurrency slot.
  if (!req.userId) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  if (activeAnalyses >= MAX_CONCURRENT_ANALYSES) {
    res.status(429).json({
      success: false,
      message: "Too many analyses running. Please try again shortly.",
    });
    return;
  }

  activeAnalyses++;

  const abortController = new AbortController();

  const onResponseClose = () => {
    if (!res.writableEnded) {
      const error = new Error("Client disconnected");
      error.name = "AbortError";
      abortController.abort(error);
    }
  };

  res.on("close", onResponseClose);

  console.log("[Analysis] Request received:", validation.data.repositoryUrl);

  const analysisPromise = analyzeRepository(
    validation.data.repositoryUrl,
    req.userId,
    abortController.signal,
  );

  // Release the concurrency slot only when the actual analysis finishes.
  analysisPromise.then(
    () => {
      activeAnalyses--;
    },
    () => {
      activeAnalyses--;
    },
  );

  try {
    console.log("[Analysis] Starting repository analysis...");
    const result = await withTimeout(
      analysisPromise,
      ANALYSIS_TIMEOUT_MS,
      (error) => abortController.abort(error),
    );

    res.status(200).json({
      success: true,
      message: "Repository analysis completed successfully",
      data: result,
    });
  } catch (error) {
    console.error("Analysis controller error:", error);

    if (res.destroyed || res.writableEnded) {
      return;
    }

    const safeError = getSafeErrorResponse(error);

    if (!res.headersSent) {
      res.status(safeError.status).json({
        success: false,
        message: safeError.message,
      });
    }
  } finally {
    res.removeListener("close", onResponseClose);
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
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 20,
    });

    res.status(200).json({
      success: true,
      data: analyses,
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
