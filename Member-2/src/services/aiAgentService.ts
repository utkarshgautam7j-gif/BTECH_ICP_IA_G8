import { z } from 'zod';
import {
  StructuredPatch,
  TaskPriority,
  TaskStatus,
  TokenCostUsage,
} from '@autodev/shared';
import { TaskDocument } from '../models/Task';

/**
 * Person 2 — tasks.json Schema Validation
 */
export const tasksJsonItemSchema = z.object({
  title: z.string().min(1),
  description: z.string().default(''),
  priority: z.nativeEnum(TaskPriority).default(TaskPriority.Medium),
  dependencies: z.array(z.string()).default([]),
  acceptanceCriteria: z.array(z.string()).default([]),
  fileHints: z.array(z.string()).default([]),
});

export const tasksJsonSchema = z.array(tasksJsonItemSchema);

/**
 * Person 2 — Structured Patch Schema
 */
export const structuredPatchSchema = z.object({
  summary: z.string().min(1),
  files: z.array(
    z.object({
      path: z.string().min(1),
      action: z.enum(['create', 'modify', 'delete']),
      diff: z.string(),
    })
  ),
});

export interface TaskContext {
  taskId: string;
  title: string;
  description: string;
  acceptanceCriteria: string[];
  fileHints: string[];
  repoFilesContent: Record<string, string>;
}

export interface ContextBuilder {
  buildContext(task: TaskDocument, workspacePath: string): Promise<TaskContext>;
}

export interface LLMProvider {
  readonly providerName: string;
  generatePatch(context: TaskContext): Promise<{
    patch: StructuredPatch;
    usage: TokenCostUsage;
  }>;
}

/**
 * Unimplemented LLM Provider placeholder.
 * Clearly labeled as unimplemented until an LLM API key and SDK are wired.
 */
export class UnimplementedLLMProvider implements LLMProvider {
  readonly providerName = 'unimplemented';

  async generatePatch(_context: TaskContext): Promise<{
    patch: StructuredPatch;
    usage: TokenCostUsage;
  }> {
    throw new Error('LLMProvider.generatePatch is unimplemented. Configure an LLM provider.');
  }
}

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  [TaskPriority.Critical]: 4,
  [TaskPriority.High]: 3,
  [TaskPriority.Medium]: 2,
  [TaskPriority.Low]: 1,
};

/**
 * Person 2 — Task Picker (selects highest-priority Pending task with met dependencies).
 */
export function pickNextTask(tasks: TaskDocument[]): TaskDocument | null {
  const completedIds = new Set(
    tasks.filter((t) => t.status === TaskStatus.Completed).map((t) => t._id.toString())
  );

  const eligible = tasks.filter(
    (t) =>
      t.status === TaskStatus.Pending &&
      t.dependencies.every((depId) => completedIds.has(depId))
  );

  if (eligible.length === 0) return null;

  eligible.sort((a, b) => PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority]);
  return eligible[0];
}

export interface TaskPlan {
  taskId: string;
  steps: string[];
  targetFiles: string[];
  summary: string;
  llmImplemented: boolean;
}

export async function generateTaskPlan(task: TaskDocument): Promise<TaskPlan> {
  return {
    taskId: task._id.toString(),
    steps: [
      `Analyze task: ${task.title}`,
      'Build context from fileHints',
      'Generate structured patch via LLMProvider (unimplemented)',
    ],
    targetFiles: task.fileHints || [],
    summary: `Plan prepared for "${task.title}" (LLM integration unimplemented)`,
    llmImplemented: false,
  };
}
