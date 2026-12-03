# Member 4 — GitHub Automation, Pull Requests, Scheduler & Webhooks

## Responsibilities
- GitHub branch creation, commit, push, and pull request automation (never pushes directly to default branch)
- Concurrency control (via `LockModel`), project pause support, admin limits, and notifications
- Daily scheduler (`gitPushScheduler.ts`)
- Run trigger & status endpoints

## Files
- `src/controllers/runController.ts` — Trigger run, list runs, get run details
- `src/routes/runRoutes.ts` — Express router mounted at `/api/projects/:projectId/runs`
- `src/services/githubAutomationService.ts` — Branch, commit, push, PR, locks, limits, notifications
- `src/worker/gitPushScheduler.ts` — Daily scheduled push cycle

## Build / Type-Check
```bash
npm run build --workspace=Member-4
```
