import { RunStatus } from '@autodev/shared';
/**
 * Person 3 — Worker Execution & Safety Runner.
 * Runs code changes and tests in an isolated environment with resource limits.
 */
export declare function runIsolatedExecution(runId: string): Promise<RunStatus>;
