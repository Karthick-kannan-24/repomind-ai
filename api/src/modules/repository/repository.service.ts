import { getRepository } from "./github.service.js";
import { getRepositoryTree } from "./github-tree.service.js";
import { shouldIncludeFile } from "./utils/file-filter.js";
import { getFilePriority } from "./utils/file-priority.js";
import { fetchSourceFiles } from "./source-fetcher.service.js";
import { detectTechStack } from "./tech-stack.service.js";
import { buildRepositoryContext } from "./repository-context.service.js";

const MAX_SELECTED_FILES = 300;

export async function scanRepository(
  owner: string,
  repo: string,
  signal?: AbortSignal,
) {
  // 1. Fetch repository metadata
  const metadata = await getRepository(owner, repo, signal);
  signal?.throwIfAborted();

  // 2. Fetch repository tree
  const treeResult = await getRepositoryTree(
    owner,
    repo,
    metadata.defaultBranch,
    signal,
  );

  signal?.throwIfAborted();

  const allFiles = treeResult.files;

  // 3. Filter files
  const filteredFiles = allFiles.filter((file) =>
    shouldIncludeFile(file.path, file.size),
  );

  // 4. Prioritize files
  const prioritizedFiles = filteredFiles.sort(
    (a, b) => getFilePriority(b.path) - getFilePriority(a.path),
  );

  // 5. Limit metadata selection
  const selectedFiles = prioritizedFiles.slice(0, MAX_SELECTED_FILES);

  // 6. Fetch actual source code (maximum 50 files)
  const sourceFiles = await fetchSourceFiles(
    owner,
    repo,
    selectedFiles,
    treeResult.commitSha,
    signal,
  );
  signal?.throwIfAborted();

  // 7. Detect technologies
  const techStack = detectTechStack(sourceFiles, metadata.language);

  // 8. Build safe, size-limited AI context
  const context = buildRepositoryContext(
    {
      name: metadata.name,
      fullName: metadata.fullName,
      description: metadata.description,
      defaultBranch: metadata.defaultBranch,
      url: metadata.url,
    },
    techStack,
    sourceFiles,
  );

  // 9. Return scan results
  return {
    repository: metadata,
    treeTruncated: treeResult.truncated,

    stats: {
      totalFiles: allFiles.length,
      eligibleFiles: filteredFiles.length,
      selectedFiles: selectedFiles.length,
      fetchedSourceFiles: sourceFiles.length,
      contextFiles: context.contextStats.includedFiles,
      skippedFiles: allFiles.length - selectedFiles.length,
      contextCharacters: context.contextStats.totalCharacters,
      estimatedTokens: context.contextStats.estimatedTokens,
      contextTruncated: context.contextStats.truncated,
    },

    techStack,

    files: selectedFiles.map((file) => ({
      path: file.path,
      size: file.size,
      sha: file.sha,
      priority: getFilePriority(file.path),
      fetched: sourceFiles.some((source) => source.path === file.path),
    })),

    // Internal source context for upcoming AI analysis
    context,
  };
}
