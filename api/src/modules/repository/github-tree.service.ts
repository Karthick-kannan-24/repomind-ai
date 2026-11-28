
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
  defaultBranch: string
): Promise<RepositoryTreeResult> {
  // 1. Resolve default branch to commit SHA
  const { data: branchData } = await octokit.rest.repos.getBranch({
    owner,
    repo,
    branch: defaultBranch,
  });

  const commitSha = branchData.commit.sha;

  // 2. Fetch the recursive GitHub tree
  const { data: treeData } = await octokit.rest.git.getTree({
    owner,
    repo,
    tree_sha: commitSha,
    recursive: "true",
  });

  // 3. Convert GitHub tree entries into our file format
  const files: RepositoryFile[] = treeData.tree
    .filter(
      (item) =>
        item.type === "blob" &&
        typeof item.path === "string" &&
        typeof item.sha === "string"
    )
    .map((item) => ({
      path: item.path!,
      size: item.size ?? 0,
      sha: item.sha!,
      url: item.url ?? "",
    }));

  // 4. Return files and truncation status
  return {
    files,
    truncated: treeData.truncated ?? false,
    commitSha,
  };
}
