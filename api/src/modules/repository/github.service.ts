
import { Octokit } from "@octokit/rest";

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN || undefined,
  userAgent: "RepoMind-AI",
});

export async function getRepository(
  owner: string,
  repo: string
) {
  const { data } = await octokit.rest.repos.get({
    owner,
    repo,
  });

  return {
    id: data.id,
    name: data.name,
    fullName: data.full_name,
    description: data.description,
    url: data.html_url,
    stars: data.stargazers_count,
    forks: data.forks_count,
    openIssues: data.open_issues_count,
    language: data.language,
    defaultBranch: data.default_branch,
    visibility: data.visibility,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}
