"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.scanForSecrets = scanForSecrets;
exports.redactLogMessage = redactLogMessage;
exports.createTempWorkspace = createTempWorkspace;
exports.cleanupTempWorkspace = cleanupTempWorkspace;
exports.validatePatch = validatePatch;
exports.applyPatch = applyPatch;
exports.executeAndTest = executeAndTest;
const promises_1 = __importDefault(require("fs/promises"));
const os_1 = __importDefault(require("os"));
const path_1 = __importDefault(require("path"));
const zod_1 = require("zod");
const shared_1 = require("@autodev/shared");
const structuredPatchSchema = zod_1.z.object({
    summary: zod_1.z.string().min(1),
    files: zod_1.z.array(zod_1.z.object({
        path: zod_1.z.string().min(1),
        action: zod_1.z.enum(['create', 'modify', 'delete']),
        diff: zod_1.z.string(),
    })),
});
const DEFAULT_LIMITS = {
    timeoutMs: 30000,
    maxMemoryMb: 512,
    maxRetries: 2,
};
const SECRET_PATTERNS = [
    /ghp_[A-Za-z0-9]{20,}/g,
    /github_pat_[A-Za-z0-9_]{20,}/g,
    /sk-[A-Za-z0-9]{20,}/g,
    /Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi,
];
/**
 * Person 3 — Secret Scanning & Log Redaction
 */
function scanForSecrets(text) {
    const findings = [];
    for (const pattern of SECRET_PATTERNS) {
        if (pattern.test(text)) {
            findings.push(pattern.source);
        }
        pattern.lastIndex = 0;
    }
    return findings;
}
function redactLogMessage(message) {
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
async function createTempWorkspace(runId) {
    const dir = path_1.default.join(os_1.default.tmpdir(), `autodev-run-${runId}`);
    await promises_1.default.mkdir(dir, { recursive: true });
    return dir;
}
async function cleanupTempWorkspace(workspacePath) {
    await promises_1.default.rm(workspacePath, { recursive: true, force: true });
}
/**
 * Person 3 — Patch Validation & Application
 */
function validatePatch(patch) {
    const parsed = structuredPatchSchema.safeParse(patch);
    if (!parsed.success) {
        return { valid: false, error: parsed.error.message };
    }
    for (const file of parsed.data.files) {
        if (file.path.includes('..') || path_1.default.isAbsolute(file.path)) {
            return { valid: false, error: `Unsafe file path in patch: ${file.path}` };
        }
        if (scanForSecrets(file.diff).length > 0) {
            return { valid: false, error: `Potential secret detected in patch for ${file.path}` };
        }
    }
    return { valid: true };
}
async function applyPatch(_workspacePath, patch) {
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
async function executeAndTest(taskTitle, limits = DEFAULT_LIMITS) {
    const secrets = scanForSecrets(taskTitle);
    if (secrets.length > 0) {
        return {
            status: shared_1.RunStatus.NeedsHuman,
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
        status: shared_1.RunStatus.NeedsHuman,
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
