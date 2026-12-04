import { Prisma } from "../../generated/prisma/client.js";
import { prisma } from "../../config/database.js";
import { scanRepository } from "../repository/repository.service.js";
import { repositoryUrlSchema } from "../repository/repository.schema.js";
import { generateAnalysisReport } from "../../ai/analysis-report.js";

export async function analyzeRepository(
  repositoryUrl: string,
  userId: string,
  signal?: AbortSignal,
) {
  // 1. Parse and validate GitHub repository URL
  const parsed = repositoryUrlSchema.parse({
    url: repositoryUrl,
  });

  const { owner, repo } = parsed.url;

  // 2. Scan the GitHub repository
  const scanResult = await scanRepository(owner, repo, signal);
  signal?.throwIfAborted();

  // 3. Extract safe AI context
  const { sourceFiles } = scanResult.context;

  // 4. Run AI analysis
  const analysisReport = await generateAnalysisReport({
    repositoryName: scanResult.repository.fullName,
    files: sourceFiles,
    signal,
  });

  // 5. Build complete analysis response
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

  // 6. Persist report for the authenticated user
  const savedAnalysis = await prisma.analysis.create({
    data: {
      userId,
      repositoryName: scanResult.repository.fullName,
      repositoryUrl: scanResult.repository.url,
      status: analysisReport.status,
      healthScore: analysisReport.metrics?.healthScore ?? null,
      totalFindings: analysisReport.metrics?.totalFindings ?? 0,
      report: JSON.parse(JSON.stringify(result)) as Prisma.InputJsonValue,
    },
    select: {
      id: true,
      createdAt: true,
    },
  });

  return {
    ...result,
    id: savedAnalysis.id,
    createdAt: savedAnalysis.createdAt,
  };
}
