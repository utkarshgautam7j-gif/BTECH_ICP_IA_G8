import { RunStatus, StructuredPatch } from '@autodev/shared';
export interface ExecutionLimits {
    timeoutMs: number;
    maxMemoryMb: number;
    maxRetries: number;
}
export interface ExecutionOutput {
    status: RunStatus;
    executed: boolean;
    logs: Array<{
        level: 'info' | 'warn' | 'error';
        message: string;
        redacted: boolean;
    }>;
    errorMessage?: string;
}
/**
 * Person 3 — Secret Scanning & Log Redaction
 */
export declare function scanForSecrets(text: string): string[];
export declare function redactLogMessage(message: string): {
    message: string;
    redacted: boolean;
};
/**
 * Person 3 — Temporary Workspace Manager
 */
export declare function createTempWorkspace(runId: string): Promise<string>;
export declare function cleanupTempWorkspace(workspacePath: string): Promise<void>;
/**
 * Person 3 — Patch Validation & Application
 */
export declare function validatePatch(patch: unknown): {
    valid: boolean;
    error?: string;
};
export declare function applyPatch(_workspacePath: string, patch: StructuredPatch): Promise<{
    applied: boolean;
    reason?: string;
}>;
/**
 * Person 3 — Execution & Test Workflow
 * Never returns Succeeded without actually executing checks.
 */
export declare function executeAndTest(taskTitle: string, limits?: ExecutionLimits): Promise<ExecutionOutput>;
