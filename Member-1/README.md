# Member 1 — Authentication, Projects & GitHub Connection

## Responsibilities
- Signup, login, logout, JWT authentication, and protected routes
- Projects dashboard, project creation, settings, and membership/roles
- GitHub OAuth/token connection (AES-256-GCM encrypted at rest)
- GitHub repository listing and selection
- Dark terminal-style React + Vite frontend

## Structure
- `backend/` — Express server, auth/project models, middleware, controllers, routes, and `githubConnectionService.ts`
- `frontend/` — React + TypeScript + Vite dashboard

## Run
```bash
npm run dev:backend
npm run dev:frontend
```
