import { GitHubRepositoryRef } from '@autodev/shared';
import { ProjectModel } from '../models/Project';
import { decryptToken, encryptToken } from '../utils/crypto';

/**
 * Person 1 — GitHub OAuth/Token Connection & Repository Listing.
 * Person 4 consumes `getDecryptedGitHubToken` rather than duplicating token management.
 */
export async function saveGitHubToken(projectId: string, token: string): Promise<void> {
  const encrypted = encryptToken(token);
  await ProjectModel.findByIdAndUpdate(projectId, { encryptedGithubToken: encrypted });
}

export async function getDecryptedGitHubToken(projectId: string): Promise<string | null> {
  const project = await ProjectModel.findById(projectId).select('+encryptedGithubToken');
  if (!project?.encryptedGithubToken) {
    return null;
  }
  return decryptToken(project.encryptedGithubToken);
}

export async function listUserGitHubRepositories(
  projectId: string
): Promise<GitHubRepositoryRef[]> {
  const token = await getDecryptedGitHubToken(projectId);
  if (!token) {
    throw new Error('No GitHub token connected for this project.');
  }

  const response = await fetch('https://api.github.com/user/repos?per_page=50&sort=updated', {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'PS08-AutoDev',
    },
  });

  if (!response.ok) {
    throw new Error(`GitHub API error: ${response.status} ${response.statusText}`);
  }

  const repos = (await response.json()) as Array<{
    name: string;
    full_name: string;
    default_branch: string;
    owner: { login: string };
  }>;

  return repos.map((repo) => ({
    owner: repo.owner.login,
    name: repo.name,
    fullName: repo.full_name,
    defaultBranch: repo.default_branch,
  }));
}
