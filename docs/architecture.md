# PS08 — AutoDev: Architecture & Team Guide

## 1. Overview & Tech Stack

- **Frontend:** React + TypeScript + Vite (`Member-1/frontend`)
- **Backend:** Node.js + Express + TypeScript (`Member-1/backend` mounting `Member-2` & `Member-4` routes)
- **Database:** MongoDB + Mongoose
- **Worker Modules:** `Member-2/src/worker/taskProcessor.ts`, `Member-3/src/worker/executionRunner.ts`, `Member-4/src/worker/gitPushScheduler.ts`
- **Shared Contracts:** `@autodev/shared` (`shared/`)

---

## 2. Shared Contracts & API Conventions

All applications import shared types, enums, and API response structures from `@autodev/shared` (`packages/shared/src/`):

- **Entities:** `User`, `Project`, `Task`, `Run`
- **Enums:**
  - `Role`: `Owner`, `Reviewer`, `Admin`
  - `TaskStatus`: `Pending`, `InProgress`, `Completed`, `Failed`
  - `RunStatus`: `Queued`, `Running`, `Succeeded`, `Failed`, `Cancelled`
- **Standard API Response Format:**
  - **Success:** `{ success: true, data: T }`
  - **Error:** `{ success: false, error: { code: string, message: string } }`

---

## 3. Authentication & Membership Conventions

*(Design specification only — full implementation will be built by Person 1.)*

- **Authentication (JWT):**
  - Users authenticate via `/api/auth/login` or `/api/auth/signup` and receive a signed JWT.
  - Clients send the token in the `Authorization: Bearer <token>` header.
- **Password Hashing (bcrypt):**
  - Passwords are never stored in plain text.
  - Passwords are salted and hashed using `bcrypt` before saving `passwordHash` in the `User` collection.
- **Project Membership Structure:**
  - Each `Project` document stores `ownerId` and a `members` array of `{ userId, role }` objects.
- **Role Responsibilities:**
  - `Owner`: Full control over the project, including settings, member management, GitHub connection, tasks, and runs.
  - `Admin`: Can manage project settings, members, tasks, and trigger/cancel runs, but cannot delete the project or remove the `Owner`.
  - `Reviewer`: Can view project details, tasks, and runs, and review/approve generated pull requests.
- **Protected API Route Validation:**
  - Express auth middleware extracts the Bearer token, verifies the JWT signature and expiration, and attaches `req.user` (`{ id, role }`) to the request.
  - Unauthenticated requests receive `401 Unauthorized` with `{ success: false, error: { code: "UNAUTHORIZED", message: "..." } }`.
- **Project Access Checks:**
  - Project-scoped routes use a project-membership middleware that verifies `req.user.id` is either the project's `ownerId` or present in `project.members` with a sufficient `Role`.
  - Insufficient permissions return `403 Forbidden`.

---

## 4. Team Responsibilities

### Person 1 — Auth, Projects & GitHub Connection
- Signup, login, logout
- Protected routes
- Projects dashboard and project creation
- Project settings, members and roles
- GitHub OAuth/token connection
- GitHub repository listing and selection
- User and Project database models
- GitHub token encryption at rest

### Person 2 — Task Management & AI Agent
- Task creation and management
- Task assignment
- AI agent integration
- Task planning and processing

### Person 3 — Code Execution, Testing & Safety
- Code execution environment
- Testing and validation
- Execution isolation
- Safety checks and resource limits

### Person 4 — GitHub Automation & Scheduling
- Branch creation
- Commit and push automation
- Pull request creation
- Scheduling and automated code push workflow

> **Important Ownership Rule:**
> Person 1 owns GitHub OAuth/token connection and repository listing.
> Person 4 consumes Person 1's GitHub connection through agreed shared interfaces. Do not duplicate GitHub OAuth or token management.

---

## 5. Parallel Development Guidelines

All 4 team members work in the same repository on separate feature branches.

### Shared Files (Coordinate Before Editing)
- `packages/shared/src/*` (contracts, enums, API types)
- `package.json` (root workspace config)
- `.env.example`

### Feature-Specific Ownership
- **Person 1:** Auth routes/middleware, User & Project models, GitHub OAuth & token encryption service, Projects UI.
- **Person 2:** Task routes/controller, Task model, AI agent planner service, Tasks UI.
- **Person 3:** Worker execution sandbox, test runner, safety/resource limiters, Run logs.
- **Person 4:** GitHub branch/commit/PR automation service (consuming Person 1's token/repo interface), cron/scheduler, Run status updates.

### Interfaces Between Members
- **Person 1 -> Person 4:** Person 1 exposes an internal backend/worker service function (e.g., `getDecryptedGitHubToken(projectId)`) and `GitHubRepositoryRef` on `Project`.
- **Person 2 -> Person 3:** Person 2 produces `Task` records and AI-generated code/plans; Person 3 executes and validates them inside a `Run`.
- **Person 3 -> Person 4:** Person 3 outputs validated changes and test results; Person 4 creates the branch, commits, pushes, and opens a PR.

### Using Mocks & Test Data
- While another member's feature is in progress, use the shared TypeScript interfaces (`User`, `Project`, `Task`, `Run`) from `@autodev/shared` to create local mock objects or seed scripts.
- Frontend components can mock API responses using `ApiResponse<T>` until backend endpoints are ready.

### Integration & Testing
- Keep PRs small and scoped to your feature branch.
- Run `npm run build` from the root before opening a PR to verify TypeScript compilation across `packages/shared`, `apps/backend`, `apps/worker`, and `apps/frontend`.
