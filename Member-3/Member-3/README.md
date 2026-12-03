# Member 3 — Patch Application, Execution Runner, Testing & Safety

## Responsibilities
- `Run`, `RunLog`, and `Lock` Mongoose models
- Temporary workspace manager (`createTempWorkspace`, `cleanupTempWorkspace`)
- Patch validation & application (`validatePatch`, `applyPatch`)
- Secret scanning (`scanForSecrets`) & log redaction (`redactLogMessage`)
- Execution timeout, retry mechanism, and `NEEDS_HUMAN` status handling
- Worker execution runner

## Files
- `src/models/Run.ts` — Mongoose `RunModel`
- `src/models/RunLog.ts` — Mongoose `RunLogModel`
- `src/models/Lock.ts` — Mongoose `LockModel`
- `src/services/codeExecutionService.ts` — Safety checks, workspace manager, test runner
- `src/worker/executionRunner.ts` — Background isolated execution runner

## Build / Type-Check
```bash
npm run build --workspace=Member-3
```
