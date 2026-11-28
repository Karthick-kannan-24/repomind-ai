
import type { SourceFile } from "./source-fetcher.service.js";
import type { TechStack } from "./tech-stack.service.js";
import { redactSecrets } from "./utils/secret-redactor.js";

const MAX_CONTEXT_CHARS = 32_000;

export interface RepositoryContext {
  repository: {
    name: string;
    fullName: string;
    description: string | null;
    defaultBranch: string;
    url: string;
  };
  techStack: TechStack;
  sourceFiles: Array<{
    path: string;
    content: string;
  }>;
  contextStats: {
    includedFiles: number;
    totalCharacters: number;
    estimatedTokens: number;
    truncated: boolean;
  };
}

export function buildRepositoryContext(
  metadata: {
    name: string;
    fullName: string;
    description: string | null;
    defaultBranch: string;
    url: string;
  },
  techStack: TechStack,
  files: SourceFile[]
): RepositoryContext {
  let remainingChars = MAX_CONTEXT_CHARS;
  let totalCharacters = 0;
  let truncated = false;

  const sourceFiles: RepositoryContext["sourceFiles"] = [];

  for (const file of files) {
    if (remainingChars <= 0) {
      truncated = true;
      break;
    }

    const sanitizedContent = redactSecrets(file.content);

    const content = sanitizedContent.slice(0, remainingChars);

    if (content.length < sanitizedContent.length) {
      truncated = true;
    }

    sourceFiles.push({
      path: file.path,
      content,
    });

    totalCharacters += content.length;
    remainingChars -= content.length;
  }

  return {
    repository: metadata,
    techStack,
    sourceFiles,
    contextStats: {
      includedFiles: sourceFiles.length,
      totalCharacters,
      estimatedTokens: Math.ceil(totalCharacters / 4),
      truncated,
    },
  };
}
