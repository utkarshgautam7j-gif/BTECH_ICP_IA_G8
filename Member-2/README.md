# Member 2 — Tasks, AI Agent, Context Builder & Task Picker

## Responsibilities
- Task creation, listing, updating, and assignment
- Task priority, dependencies, acceptance criteria, and file hints
- `tasks.json` Zod schema validation
- Task picker (`pickNextTask`)
- Context builder & LLM provider interfaces (LLM currently unimplemented)
- Structured patch schema & token/cost tracking
- Worker task processor

## Files
- `src/models/Task.ts` — Mongoose `TaskModel`
- `src/controllers/taskController.ts` — Task CRUD & AI processing endpoints
- `src/routes/taskRoutes.ts` — Express router mounted at `/api/projects/:projectId/tasks`
- `src/services/aiAgentService.ts` — Schemas, `pickNextTask`, `ContextBuilder`, `LLMProvider`
- `src/worker/taskProcessor.ts` — Background task polling loop

## Build / Type-Check
```bash
npm run build --workspace=Member-2
```
