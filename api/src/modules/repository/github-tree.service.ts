import { Octokit } from "@octokit/rest";

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN || undefined,
  userAgent: "RepoMind-AI",
});

export interface RepositoryFile {
  path: string;
  size: number;
  sha: string;
  url: string;
}

export interface RepositoryTreeResult {
  files: RepositoryFile[];
  truncated: boolean;
  commitSha: string;
}

export async function getRepositoryTree(
  owner: string,
  repo: string,
  defaultBranch: string,
  signal?: AbortSignal,
): Promise<RepositoryTreeResult> {
  signal?.throwIfAborted();

  // 1. Resolve default branch to commit SHA
  const { data: branchData } = await octokit.rest.repos.getBranch({
    owner,
    repo,
    branch: defaultBranch,
    ...(signal ? { request: { signal } } : {}),
  });

  signal?.throwIfAborted();

  const commitSha = branchData.commit.sha;

  // 2. Fetch the recursive GitHub tree
  const { data: treeData } = await octokit.rest.git.getTree({
    owner,
    repo,
    tree_sha: commitSha,
    recursive: "true",
    ...(signal ? { request: { signal } } : {}),
  });

  signal?.throwIfAborted();

  // 3. Convert GitHub tree entries into our file format
  const files: RepositoryFile[] = treeData.tree
    .filter(
      (item) =>
        item.type === "blob" &&
        typeof item.path === "string" &&
        typeof item.sha === "string",
    )
    .map((item) => ({
      path: item.path!,
      size: item.size ?? 0,
      sha: item.sha!,
      url: item.url ?? "",
    }));

  return {
    files,
    truncated: treeData.truncated ?? false,
    commitSha,
  };
}
