# DevFlow AI

DevFlow AI is a production-style full-stack SaaS portfolio project for managing software delivery with AI-assisted workflows. It combines workspace management, project tracking, Kanban execution, collaboration, analytics, AI code review, AI task generation, and weekly reporting in one product.

## What’s implemented

- Multi-workspace authentication flow with JWT access tokens and refresh-token sessions
- Workspace, project, task, comment, activity log, analytics, and AI API modules
- Prisma schema for PostgreSQL with SaaS-style tenant scoping
- React frontend with login/signup, dashboards, Kanban board, task detail, AI review, AI task generation, reports, team, settings, and admin views
- Mock AI fallback mode plus an OpenAI-compatible HTTP provider layer
- Docker Compose for local PostgreSQL

## Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, Zustand, dnd-kit
- Backend: Node.js, Express, TypeScript, Prisma, PostgreSQL, JWT, bcryptjs, Zod
- AI: provider abstraction with mock fallback and OpenAI Responses API support

## Monorepo structure

```text
apps/
  api/
  web/
packages/
  shared/
```

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Copy environment files:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

3. Start PostgreSQL with Docker:

```bash
docker compose up -d db
```

4. Generate Prisma client and run migrations:

```bash
npm run prisma:generate --workspace @devflow-ai/api
npm run prisma:migrate --workspace @devflow-ai/api
npm run prisma:seed --workspace @devflow-ai/api
```

5. Start the monorepo:

```bash
npm run dev
```

## Key routes

- API health: `GET /api/v1/health`
- Auth: `/api/v1/auth/*`
- Workspaces: `/api/v1/workspaces/*`
- Projects: `/api/v1/workspaces/:workspaceId/projects`
- Tasks: `/api/v1/projects/:projectId/tasks`
- AI: `/api/v1/ai/*`

## Demo seed accounts

- Owner: `owner@devflow.local`
- Developer: `developer@devflow.local`
- Password: `Password123!`

## Verification

- Backend type-check: `npm run lint --workspace @devflow-ai/api`
- Backend build: `npm run build --workspace @devflow-ai/api`
- Frontend type-check: `npm run lint --workspace @devflow-ai/web`
- Frontend build: `npm run build --workspace @devflow-ai/web`
- Backend tests: `npm test --workspace @devflow-ai/api`

## Notes

- If `OPENAI_API_KEY` is not set, the platform uses a deterministic mock AI provider so the UI and API flows remain usable for demos.
- The current implementation focuses on a strong MVP and architecture foundation. Team invitations, notifications, real file uploads, payments, GitHub integration, and real-time collaboration are good next steps.
