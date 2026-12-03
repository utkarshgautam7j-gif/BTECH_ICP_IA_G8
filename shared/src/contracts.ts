import { Role, RunStatus, TaskPriority, TaskStatus } from './enums';

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface ProjectMember {
  userId: string;
  role: Role;
}

export interface GitHubRepositoryRef {
  owner: string;
  name: string;
  fullName: string;
  defaultBranch?: string;
}

export interface ProjectSchedule {
  enabled: boolean;
  cronExpression: string;
  timezone?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  ownerId: string;
  members: ProjectMember[];
  githubRepository?: GitHubRepositoryRef | null;
  isPaused?: boolean;
  schedule?: ProjectSchedule;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dependencies: string[];
  acceptanceCriteria: string[];
  fileHints: string[];
  attempts: number;
  prStatus?: 'none' | 'open' | 'merged' | 'closed';
  prUrl?: string | null;
  createdBy: string;
  assignedTo?: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface StructuredPatchFile {
  path: string;
  action: 'create' | 'modify' | 'delete';
  diff: string;
}

export interface StructuredPatch {
  summary: string;
  files: StructuredPatchFile[];
}

export interface TokenCostUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  estimatedCostUsd: number;
}

export interface RunResult {
  branchName?: string;
  commitSha?: string;
  pullRequestUrl?: string;
  summary?: string;
  errorMessage?: string;
  tokenUsage?: TokenCostUsage;
}

export interface Run {
  id: string;
  taskId: string;
  projectId: string;
  status: RunStatus;
  attempt: number;
  startedAt?: Date | string | null;
  completedAt?: Date | string | null;
  logs: string[];
  result?: RunResult | null;
}

export interface RunLog {
  id: string;
  runId: string;
  level: 'info' | 'warn' | 'error';
  message: string;
  redacted: boolean;
  timestamp: Date | string;
}

export interface Lock {
  id: string;
  resourceKey: string;
  ownerId: string;
  expiresAt: Date | string;
}
