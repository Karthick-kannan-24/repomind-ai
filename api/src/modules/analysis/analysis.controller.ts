import type { Request, Response } from "express";
import { analysisRequestSchema } from "./analysis.schema.js";
import { analyzeRepository } from "./analysis.service.js";

let activeAnalyses = 0;

const MAX_CONCURRENT_ANALYSES = 2;
const ANALYSIS_TIMEOUT_MS = 120_000;

function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number
): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error("AnalysisTimeout"));
    }, timeoutMs);

    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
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
  req: Request,
  res: Response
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

  if (activeAnalyses >= MAX_CONCURRENT_ANALYSES) {
    res.status(429).json({
      success: false,
      message: "Too many analyses running. Please try again shortly.",
    });
    return;
  }

  activeAnalyses++;

  console.log("[Analysis] Request received:", validation.data.repositoryUrl);

  const analysisPromise = analyzeRepository(
    validation.data.repositoryUrl
  );

  // Release the concurrency slot only when the actual analysis finishes.
  analysisPromise.then(
    () => {
      activeAnalyses--;
    },
    () => {
      activeAnalyses--;
    }
  );

  try {
    console.log("[Analysis] Starting repository analysis...");
    const result = await withTimeout(
      analysisPromise,
      ANALYSIS_TIMEOUT_MS
    );

    res.status(200).json({
      success: true,
      message: "Repository analysis completed successfully",
      data: result,
    });
  } catch (error) {
    console.error("Analysis controller error:", error);

    const safeError = getSafeErrorResponse(error);

    if (!res.headersSent) {
      res.status(safeError.status).json({
        success: false,
        message: safeError.message,
      });
    }
  }
}