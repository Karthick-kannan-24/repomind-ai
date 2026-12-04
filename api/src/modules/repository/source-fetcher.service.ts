import { Octokit } from "@octokit/rest";
import type { RepositoryFile } from "./github-tree.service.js";

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN || undefined,
  userAgent: "RepoMind-AI",
});

const MAX_FILES = 50;
const MAX_FILE_BYTES = 50 * 1024;
const MAX_TOTAL_BYTES = 1024 * 1024;
const CONCURRENCY = 5;

export interface SourceFile {
  path: string;
  content: string;
  size: number;
  sha: string;
}

async function fetchFile(
  owner: string,
  repo: string,
  file: RepositoryFile,
  commitSha: string,
  signal?: AbortSignal,
): Promise<SourceFile | null> {
  signal?.throwIfAborted();

  if (file.size > MAX_FILE_BYTES) {
    return null;
  }

  const requestSignal = signal
    ? AbortSignal.any([signal, AbortSignal.timeout(15_000)])
    : AbortSignal.timeout(15_000);

  try {
    const { data } = await octokit.rest.repos.getContent({
      owner,
      repo,
      path: file.path,
      ref: commitSha,
      request: {
        signal: requestSignal,
      },
    });

    signal?.throwIfAborted();

    if (Array.isArray(data) || data.type !== "file") {
      return null;
    }

    if (!("content" in data) || !data.content) {
      return null;
    }

    const content = Buffer.from(data.content, "base64").toString("utf8");

    if (
      content.includes("\u0000") ||
      Buffer.byteLength(content, "utf8") > MAX_FILE_BYTES
    ) {
      return null;
    }

    return {
      path: file.path,
      content,
      size: Buffer.byteLength(content, "utf8"),
      sha: file.sha,
    };
  } catch (error) {
    if (signal?.aborted) {
      throw signal.reason ?? new DOMException("Analysis aborted", "AbortError");
    }

    console.warn(`Unable to fetch ${file.path}:`, error);
    return null;
  }
}

export async function fetchSourceFiles(
  owner: string,
  repo: string,
  files: RepositoryFile[],
  commitSha: string,
  signal?: AbortSignal,
): Promise<SourceFile[]> {
  const selectedFiles = files.slice(0, MAX_FILES);
  const fetchedFiles: SourceFile[] = [];

  let totalBytes = 0;

  for (let i = 0; i < selectedFiles.length; i += CONCURRENCY) {
    signal?.throwIfAborted();

    const batch = selectedFiles.slice(i, i + CONCURRENCY);

    const results = await Promise.all(
      batch.map((file) => fetchFile(owner, repo, file, commitSha, signal)),
    );

    signal?.throwIfAborted();

    for (const result of results) {
      if (!result) continue;

      if (totalBytes + result.size > MAX_TOTAL_BYTES) {
        continue;
      }

      totalBytes += result.size;
      fetchedFiles.push(result);
    }

    if (totalBytes >= MAX_TOTAL_BYTES) {
      break;
    }
  }

  return fetchedFiles;
}
