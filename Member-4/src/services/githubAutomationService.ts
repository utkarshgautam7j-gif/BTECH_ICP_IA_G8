import { RunResult } from '@autodev/shared';
import { LockModel } from '@autodev/member-3';

export interface AdminLimits {
  maxDailyRunsPerProject: number;
  maxConcurrentRuns: number;
}

export const DEFAULT_ADMIN_LIMITS: AdminLimits = {
  maxDailyRunsPerProject: 10,
  maxConcurrentRuns: 2,
};

/**
 * Person 4 — Concurrency Control (Lock acquisition & release)
 */
export async function acquireProjectLock(
  projectId: string,
  ownerId: string,
  ttlMs = 300_000
): Promise<boolean> {
  const resourceKey = `project:${projectId}`;
  const existing = await LockModel.findOne({ resourceKey });
  if (existing && existing.expiresAt > new Date()) {
    return false;
  }
  await LockModel.findOneAndUpdate(
    { resourceKey },
    { resourceKey, ownerId, expiresAt: new Date(Date.now() + ttlMs) },
    { upsert: true }
  );
  return true;
}

export async function releaseProjectLock(projectId: string): Promise<void> {
  await LockModel.deleteOne({ resourceKey: `project:${projectId}` });
}

/**
 * Person 4 — GitHub Branch, Commit, Push & PR Services
 * Never pushes directly to the default branch.
 */
export async function createFeatureBranch(
  _token: string,
  _repoFullName: string,
  branchName: string,
  defaultBranch = 'main'
): Promise<{ created: boolean; branchName: string; reason?: string }> {
  if (branchName === defaultBranch || branchName === 'main' || branchName === 'master') {
    throw new Error('Direct push or branch creation targeting default branch is forbidden.');
  }
  return {
    created: false,
    branchName,
    reason: 'GitHub Git Data API branch creation not yet wired.',
  };
}

export async function commitAndPushChanges(
  _token: string,
  _repoFullName: string,
  branchName: string,
  _commitMessage: string
): Promise<{ pushed: boolean; reason?: string }> {
  if (branchName === 'main' || branchName === 'master') {
    throw new Error('Direct push to default branch is forbidden.');
  }
  return {
    pushed: false,
    reason: 'GitHub commit/push service not yet wired.',
  };
}

export async function createPullRequest(
  _token: string,
  _repoFullName: string,
  _branchName: string,
  _baseBranch: string,
  _title: string
): Promise<{ created: boolean; pullRequestUrl?: string; reason?: string }> {
  return {
    created: false,
    reason: 'GitHub Pull Request API not yet wired.',
  };
}

export async function sendRunNotification(
  projectId: string,
  message: string
): Promise<void> {
  console.log(`[notification] Project ${projectId}: ${message}`);
}

export async function runGitHubAutomationWorkflow(
  projectId: string,
  repoFullName: string,
  branchName: string,
  commitMessage: string,
  token: string | null,
  isPaused = false,
  defaultBranch = 'main'
): Promise<RunResult> {
  if (isPaused) {
    return { errorMessage: 'Project automation is currently paused.' };
  }

  if (!token) {
    return {
      errorMessage: 'Cannot run GitHub automation: no GitHub token connected for this project.',
    };
  }

  const locked = await acquireProjectLock(projectId, `run-${Date.now()}`);
  if (!locked) {
    return { errorMessage: 'Another automation run is already in progress for this project.' };
  }

  try {
    await createFeatureBranch(token, repoFullName, branchName, defaultBranch);
    await commitAndPushChanges(token, repoFullName, branchName, commitMessage);
    await createPullRequest(token, repoFullName, branchName, defaultBranch, commitMessage);
    await sendRunNotification(projectId, `Automation workflow prepared for ${branchName}`);

    return {
      branchName,
      summary: `Automation structure executed for ${repoFullName} on ${branchName} (GitHub API calls pending).`,
    };
  } finally {
    await releaseProjectLock(projectId);
  }
}
