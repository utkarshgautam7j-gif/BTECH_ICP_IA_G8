import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { z } from 'zod';
import { RunStatus, StructuredPatch } from '@autodev/shared';

const structuredPatchSchema = z.object({
  summary: z.string().min(1),
  files: z.array(
    z.object({
      path: z.string().min(1),
      action: z.enum(['create', 'modify', 'delete']),
      diff: z.string(),
    })
  ),
});

export interface ExecutionLimits {
  timeoutMs: number;
  maxMemoryMb: number;
  maxRetries: number;
}

export interface ExecutionOutput {
  status: RunStatus;
  executed: boolean;
  logs: Array<{ level: 'info' | 'warn' | 'error'; message: string; redacted: boolean }>;
  errorMessage?: string;
}

const DEFAULT_LIMITS: ExecutionLimits = {
  timeoutMs: 30_000,
  maxMemoryMb: 512,
  maxRetries: 2,
};

const SECRET_PATTERNS: RegExp[] = [
  /ghp_[A-Za-z0-9]{20,}/g,
  /github_pat_[A-Za-z0-9_]{20,}/g,
  /sk-[A-Za-z0-9]{20,}/g,
  /Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi,
  /AKIA[0-9A-Z]{16}/g,
  /xox[baprs]-[A-Za-z0-9-]{10,}/g,
  /sk_live_[A-Za-z0-9]{20,}/g,
  /AIza[0-9A-Za-z_-]{30,}/g,
];

/**
 * Person 3 — Secret Scanning & Log Redaction
 */
export function scanForSecrets(text: string): string[] {
  const findings: string[] = [];
  for (const pattern of SECRET_PATTERNS) {
    if (pattern.test(text)) {
      findings.push(pattern.source);
    }
    pattern.lastIndex = 0;
  }
  return findings;
}

export function redactLogMessage(message: string): { message: string; redacted: boolean } {
  let redacted = false;
  let output = message;
  for (const pattern of SECRET_PATTERNS) {
    if (pattern.test(output)) {
      redacted = true;
      output = output.replace(pattern, '[REDACTED_SECRET]');
    }
    pattern.lastIndex = 0;
  }
  return { message: output, redacted };
}

/**
 * Person 3 — Temporary Workspace Manager
 */
export async function createTempWorkspace(runId: string): Promise<string> {
  const dir = path.join(os.tmpdir(), `autodev-run-${runId}`);
  await fs.mkdir(dir, { recursive: true });
  return dir;
}

export async function cleanupTempWorkspace(workspacePath: string): Promise<void> {
  await fs.rm(workspacePath, { recursive: true, force: true });
}

/**
 * Person 3 — Patch Validation & Application
 */
export function validatePatch(patch: unknown): { valid: boolean; error?: string } {
  const parsed = structuredPatchSchema.safeParse(patch);
  if (!parsed.success) {
    return { valid: false, error: parsed.error.message };
  }
  for (const file of parsed.data.files) {
    if (file.path.includes('..') || path.isAbsolute(file.path)) {
      return { valid: false, error: `Unsafe file path in patch: ${file.path}` };
    }
    if (scanForSecrets(file.diff).length > 0) {
      return { valid: false, error: `Potential secret detected in patch for ${file.path}` };
    }
  }
  return { valid: true };
}

export async function applyPatch(
  _workspacePath: string,
  patch: StructuredPatch
): Promise<{ applied: boolean; reason?: string }> {
  const validation = validatePatch(patch);
  if (!validation.valid) {
    return { applied: false, reason: validation.error };
  }
  return { applied: false, reason: 'Patch application in isolated container is not yet wired.' };
}

/**
 * Person 3 — Execution & Test Workflow
 * Never returns Succeeded without actually executing checks.
 */
export async function executeAndTest(
  taskTitle: string,
  limits: ExecutionLimits = DEFAULT_LIMITS
): Promise<ExecutionOutput> {
  const secrets = scanForSecrets(taskTitle);
  if (secrets.length > 0) {
    return {
      status: RunStatus.NeedsHuman,
      executed: false,
      logs: [
        {
          level: 'error',
          message: '[safety] Potential secret detected in task input. Marked NEEDS_HUMAN.',
          redacted: true,
        },
      ],
      errorMessage: 'Safety check failed: potential secret in input.',
    };
  }

  return {
    status: RunStatus.NeedsHuman,
    executed: false,
    logs: [
      {
        level: 'warn',
        message: `[execution] Isolated test runner not yet configured (timeout=${limits.timeoutMs}ms, maxRetries=${limits.maxRetries}). Marked NEEDS_HUMAN.`,
        redacted: false,
      },
    ],
    errorMessage: 'Test execution environment not yet configured; requires human review.',
  };
}
