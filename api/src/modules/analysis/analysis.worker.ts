import { prisma } from "../../config/database.js";
import { analyzeRepository } from "./analysis.service.js";
import { createNotification } from "../notifications/notification.service.js";

const MAX_CONCURRENT_ANALYSES = 2;
const WORKER_POLL_INTERVAL_MS = 2_000;
const ANALYSIS_TIMEOUT_MS = 120_000;

let activeAnalyses = 0;
let isDispatching = false;
let workerStarted = false;

async function processJob(jobId: string): Promise<void> {
  try {
    const job = await prisma.analysisJob.findUnique({
      where: { id: jobId },
      select: {
        id: true,
        userId: true,
        repositoryUrl: true,
      },
    });

    if (!job) return;

    console.log("[Analysis Worker] Processing job:", job.id);

    await analyzeRepository(job.repositoryUrl, job.userId, {
      jobId: job.id,
      signal: AbortSignal.timeout(ANALYSIS_TIMEOUT_MS),
    });

    console.log("[Analysis Worker] Completed job:", job.id);
  } catch (error) {
    console.error("[Analysis Worker] Job failed:", jobId, error);

    try {
      await prisma.$transaction(async (tx) => {
        const result = await tx.analysisJob.updateMany({
          where: {
            id: jobId,
            status: "RUNNING",
          },
          data: {
            status: "FAILED",
            currentStep: "Analysis failed",
            errorMessage:
              error instanceof Error &&
              (error.name === "TimeoutError" || error.name === "AbortError")
                ? "Analysis timed out. Please try again."
                : "Repository analysis failed. Please try again.",
            completedAt: new Date(),
          },
        });

        if (result.count !== 1) return;

        const job = await tx.analysisJob.findUnique({
          where: { id: jobId },
          select: {
            userId: true,
            repositoryName: true,
            repositoryUrl: true,
          },
        });

        if (!job) return;

        const repositoryName =
          job.repositoryName ??
          new URL(job.repositoryUrl).pathname.replace(/^\/|\/$/g, "");

        await createNotification(tx, {
          userId: job.userId,
          jobId,
          type: "FAILED",
          title: "Analysis failed",
          message: `Analysis of ${repositoryName} failed. Please try again.`,
        });
      });
    } catch (updateError) {
      console.error(
        "[Analysis Worker] Failed to update job status:",
        updateError,
      );
    }
  } finally {
    activeAnalyses--;
    void dispatchPendingJobs();
  }
}

async function dispatchPendingJobs(): Promise<void> {
  if (isDispatching) return;

  isDispatching = true;

  try {
    while (activeAnalyses < MAX_CONCURRENT_ANALYSES) {
      const pendingJob = await prisma.analysisJob.findFirst({
        where: { status: "PENDING" },
        orderBy: { createdAt: "asc" },
        select: { id: true },
      });

      if (!pendingJob) break;

      const claimed = await prisma.$transaction(async (tx) => {
        const result = await tx.analysisJob.updateMany({
          where: {
            id: pendingJob.id,
            status: "PENDING",
          },
          data: {
            status: "RUNNING",
            progress: 2,
            currentStep: "Starting analysis",
            startedAt: new Date(),
            errorMessage: null,
          },
        });

        if (result.count !== 1) return false;

        const job = await tx.analysisJob.findUnique({
          where: { id: pendingJob.id },
          select: {
            id: true,
            userId: true,
            repositoryName: true,
            repositoryUrl: true,
          },
        });

        if (job) {
          const repositoryName =
            job.repositoryName ??
            new URL(job.repositoryUrl).pathname.replace(/^\/|\/$/g, "");

          await createNotification(tx, {
            userId: job.userId,
            jobId: job.id,
            type: "RUNNING",
            title: "Analysis started",
            message: `Analysis of ${repositoryName} has started.`,
          });
        }

        return true;
      });

      if (!claimed) continue;

      activeAnalyses++;

      void processJob(pendingJob.id);
    }
  } catch (error) {
    console.error("[Analysis Worker] Dispatch error:", error);
  } finally {
    isDispatching = false;
  }
}

async function recoverInterruptedJobs(): Promise<void> {
  const interruptedJobs = await prisma.analysisJob.findMany({
    where: { status: "RUNNING" },
    select: {
      id: true,
      analysisId: true,
    },
  });

  for (const job of interruptedJobs) {
    if (job.analysisId) {
      await prisma.analysisJob.update({
        where: { id: job.id },
        data: {
          status: "COMPLETED",
          progress: 100,
          currentStep: "Analysis completed",
          completedAt: new Date(),
        },
      });
    } else {
      await prisma.analysisJob.update({
        where: { id: job.id },
        data: {
          status: "PENDING",
          progress: 0,
          currentStep: "Queued after service restart",
          startedAt: null,
        },
      });
    }
  }

  if (interruptedJobs.length > 0) {
    console.log(
      `[Analysis Worker] Recovered ${interruptedJobs.length} interrupted job(s).`,
    );
  }
}

export function startAnalysisWorker(): void {
  if (workerStarted) return;

  workerStarted = true;

  void (async () => {
    try {
      await recoverInterruptedJobs();

      await dispatchPendingJobs();

      setInterval(() => {
        void dispatchPendingJobs();
      }, WORKER_POLL_INTERVAL_MS);

      console.log("[Analysis Worker] Started successfully.");
    } catch (error) {
      workerStarted = false;
      console.error("[Analysis Worker] Startup failed:", error);
    }
  })();
}
