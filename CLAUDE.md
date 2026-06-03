# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Hospital Follow-up Management System (随访管理系统) — a B/S application for managing patient follow-ups, surveys, call center operations, health education, and statistics reporting. Chinese-language UI throughout.

## Tech Stack

- **Backend**: Node.js + Express 5 + TypeScript + Prisma 6 (ORM) + JWT + bcryptjs
- **Frontend**: React 19 + TypeScript + Vite 8 + Ant Design 6 + Zustand 5 + React Router 7 + ECharts + Axios
- **Database**: PostgreSQL (Prisma provider: `postgresql`)

## Development Commands

### Backend (from `backend/`)
```bash
npm run dev              # Start dev server with ts-node (port 8080)
npm run build            # Compile TypeScript to dist/
npm run start            # Run compiled JS from dist/
npx tsc --noEmit         # Type-check only
npm run prisma:generate  # Regenerate Prisma client from schema
npm run prisma:migrate   # Run database migrations
npm run prisma:studio    # Open Prisma Studio GUI
```

### Frontend (from `frontend/`)
```bash
npm run dev              # Start Vite dev server (port 5173, proxies /api to :8080)
npm run build            # Type-check + Vite production build
npm run lint             # ESLint check
npx tsc --noEmit         # Type-check only
```

## Architecture

### Backend — Three-Layer Pattern

**Route → Service → Prisma** (no controller layer in Express)

- **Routes** (`src/routes/`): Thin HTTP handlers only. Parse request params, call service, return response. No business logic, no direct Prisma imports. Every handler wrapped in try/catch.
- **Services** (`src/services/`): All business logic lives here. Import from `../lib/prisma` and other utils. Services throw errors; routes catch and map to HTTP status.
- **Prisma** (`prisma/schema.prisma`): Single source of truth for data models. Uses `@@map()` for SQL Server table names and `@map()` for column snake_case mapping.

Route registration in `src/server.ts` — auth routes are public, all others protected by `authMiddleware`.

### Frontend Structure

- **API layer** (`src/api/`): One file per domain. `client.ts` is the shared Axios instance with JWT interceptor (auto-redirect on 401).
- **Pages** (`src/pages/`): One component per route. Use Ant Design components directly.
- **Store** (`src/store/`): Zustand stores for global state (currently auth only).
- **Layout** (`src/components/Layout.tsx`): Sidebar navigation + header shell with `<Outlet />`.

### API Convention

All API responses follow: `{ success: boolean, message?: string, data?: any }`

Routes: `/api/auth` (public), `/api/patients`, `/api/followup-plans`, `/api/followup-tasks`, `/api/surveys`, `/api/calls`, `/api/groups`, `/api/education`, `/api/statistics`, `/api/integration` (all auth-protected).

### Authentication Flow

JWT-based. `src/utils/jwt.ts` generates/verifies tokens. `src/middleware/auth.ts` extracts Bearer token from Authorization header. Frontend stores token in localStorage, attaches via Axios interceptor.

## Key Constraints

- **Prisma version**: Must stay on v6 for stability. Schema uses `@map("snake_case")` for DB columns, TypeScript uses camelCase.
- **No controller layer**: Express routes are thin; business logic goes in services. Do not add a controller layer.
- **No System.err**: Use a logging framework, never `console.err`/`System.err.println` for error output.
- **Chinese UI**: All user-facing strings are in Chinese.
- **Database column naming**: Schema uses `@map("snake_case")` for DB columns, TypeScript uses camelCase.

## Environment Variables

Backend `.env`:
- `DATABASE_URL` — PostgreSQL connection string
- `JWT_SECRET` — Token signing key
- `JWT_EXPIRATION` — Token TTL in ms (default 86400000 = 24h)
- `PORT` — Server port (default 8080)

Frontend: `VITE_API_BASE_URL` (defaults to `http://localhost:8080/api`)

## Project Documents

- `项目设计与架构文档.md` — Full system design, requirements, architecture
- `开发任务规划.md` — 5-phase development plan and API planning
- `技术栈对比分析.md` — Tech stack comparison (Node.js vs Go vs Java)
