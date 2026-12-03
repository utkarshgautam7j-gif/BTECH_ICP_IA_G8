# PS08 — AutoDev: Daily AI Code Push System

Common monorepo foundation for **BTECH_ICP_IA_G8**.

## Tech Stack

- **Frontend:** React + TypeScript + Vite (`Member-1/frontend`)
- **Backend:** Node.js + Express + TypeScript (`Member-1/backend` + `Member-2`, `Member-3`, `Member-4` modules)
- **Database:** MongoDB + Mongoose
- **Shared Contracts:** TypeScript types, enums, and API response conventions (`shared/`)

## Project Structure

```text
PS08-AutoDev/
├── Member-1/           # Auth, Projects, GitHub Connection, Frontend Dashboard
│   ├── backend/
│   ├── frontend/
│   └── README.md
├── Member-2/           # Tasks, AI Agent, Context Builder, Task Picker
│   ├── src/
│   └── README.md
├── Member-3/           # Patch Application, Execution Runner, Testing, Safety
│   ├── src/
│   └── README.md
├── Member-4/           # GitHub Automation, Pull Requests, Scheduler, Webhooks
│   ├── src/
│   └── README.md
├── shared/             # @autodev/shared contracts, enums, and API types
├── docs/
│   └── architecture.md # Architecture, auth, roles, and parallel dev guide
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Getting Started

1. Copy `.env.example` to `.env` and fill in your local values (`MONGODB_URI`, `JWT_SECRET` >= 16 chars, `TOKEN_ENCRYPTION_KEY` >= 32 chars).
2. Install dependencies from the root directory:
   ```bash
   npm install
   ```
3. Build all workspaces:
   ```bash
   npm run build
   ```
4. Run the backend and frontend in separate terminals:
   ```bash
   npm run dev:backend
   npm run dev:frontend
   ```

See [docs/architecture.md](docs/architecture.md) for team responsibilities, conventions, and parallel development guidelines.
