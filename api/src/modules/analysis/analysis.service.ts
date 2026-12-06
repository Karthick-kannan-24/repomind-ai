import { Prisma } from "../../generated/prisma/client.js";
import { prisma } from "../../config/database.js";
import { scanRepository } from "../repository/repository.service.js";
import { repositoryUrlSchema } from "../repository/repository.schema.js";
import { generateAnalysisReport } from "../../ai/analysis-report.js";
import { createNotification } from "../notifications/notification.service.js";

interface AnalyzeRepositoryOptions {
  jobId: string;
  signal?: AbortSignal;
}

export async function analyzeRepository(
  repositoryUrl: string,
  userId: string,
  options: AnalyzeRepositoryOptions,
) {
  const { jobId, signal } = options;

  // 1. Validate repository URL
  const parsed = repositoryUrlSchema.parse({
    url: repositoryUrl,
  });

  const { owner, repo } = parsed.url;

  await updateJobProgress(jobId, 5, "Scanning repository");

  // 2. Scan GitHub repository
  const scanResult = await scanRepository(owner, repo, signal);
  signal?.throwIfAborted();

  const { sourceFiles } = scanResult.context;

  await updateJobProgress(jobId, 20, "Repository scan completed");

  // 3. Run AI agents
  const analysisReport = await generateAnalysisReport({
    repositoryName: scanResult.repository.fullName,
    files: sourceFiles,
    signal,
    onProgress: async (progress, currentStep) => {
      await updateJobProgress(jobId, progress, currentStep);
    },
  });

  const result = {
    repository: {
      name: scanResult.repository.name,
      fullName: scanResult.repository.fullName,
      description: scanResult.repository.description,
      url: scanResult.repository.url,
      defaultBranch: scanResult.repository.defaultBranch,
    },
    scan: {
      stats: scanResult.stats,
      treeTruncated: scanResult.treeTruncated,
      techStack: scanResult.techStack,
    },
    analysis: analysisReport,
  };

  signal?.throwIfAborted();

  await updateJobProgress(jobId, 92, "Saving analysis report");

  // 4. Persist report and link it to the job atomically
  const savedAnalysis = await prisma.$transaction(async (tx) => {
    const analysis = await tx.analysis.create({
      data: {
        userId,
        repositoryName: scanResult.repository.fullName,
        repositoryUrl: scanResult.repository.url,
        status: analysisReport.status,
        healthScore: analysisReport.metrics?.healthScore ?? null,
        totalFindings: analysisReport.metrics?.totalFindings ?? 0,
        report: JSON.parse(JSON.stringify(result)) as Prisma.InputJsonValue,
        job: {
          connect: { id: jobId },
        },
      },
      select: {
        id: true,
        createdAt: true,
      },
    });

    await tx.analysisJob.update({
      where: { id: jobId },
      data: {
        analysisId: analysis.id,
        repositoryName: scanResult.repository.fullName,
        status: "COMPLETED",
        progress: 100,
        currentStep: "Analysis completed",
        errorMessage: null,
        completedAt: new Date(),
      },
    });

    await createNotification(tx, {
      userId,
      jobId,
      type: "COMPLETED",
      title: "Analysis completed",
      message: `Analysis of ${scanResult.repository.fullName} has completed successfully.`,
    });

    return analysis;
  });

  return {
    ...result,
    id: savedAnalysis.id,
    createdAt: savedAnalysis.createdAt,
  };
}

async function updateJobProgress(
  jobId: string,
  progress: number,
  currentStep: string,
) {
  await prisma.analysisJob.update({
    where: { id: jobId },
    data: {
      progress,
      currentStep,
    },
  });
}
