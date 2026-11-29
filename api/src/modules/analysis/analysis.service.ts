
import { scanRepository } from "../repository/repository.service.js";
import { repositoryUrlSchema } from "../repository/repository.schema.js";
import { generateAnalysisReport } from "../../ai/analysis-report.js";

export async function analyzeRepository(
  repositoryUrl: string
) {
  // 1. Parse and validate GitHub repository URL
  const parsed = repositoryUrlSchema.parse({
    url: repositoryUrl,
  });

  const { owner, repo } = parsed.url;

  // 2. Scan the GitHub repository
  const scanResult = await scanRepository(owner, repo);

  // 3. Extract safe AI context (never expose raw source in API response)
  const { sourceFiles } = scanResult.context;

  // 4. Run AI analysis and generate unified report
  const analysisReport = await generateAnalysisReport({
    repositoryName: scanResult.repository.fullName,
    files: sourceFiles,
  });

  // 5. Return combined scanner + AI results
  return {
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
}
