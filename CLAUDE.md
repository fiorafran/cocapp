# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev              # start development server at localhost:3000
npm run build            # production build
npm run lint             # eslint

npx prisma migrate dev   # apply schema changes to DB (also regenerates client)
npx prisma generate      # regenerate Prisma client without migrating
npx prisma studio        # open DB GUI at localhost:5555

# Seed admin user (admin@cocapp.com / admin123)
npx ts-node --compiler-options '{"module":"CommonJS"}' prisma/seed.ts
```

## Architecture

Full-stack Next.js 15 (App Router) app for managing Clash of Clans clan member attendance.

**Data flow**: Next.js Server Components fetch clan data from CoC REST API, merge with local `PlayerStatus` table, and render. Admin users toggle active/inactive state via client-side PATCH requests that upsert into `PlayerStatus`.

**Auth**: NextAuth v5 (beta) with Credentials provider. JWT sessions carry `role: "ADMIN" | "USER"`. `src/middleware.ts` protects all routes except `/login`. Server-side role checks in API routes and Server Components via `auth()` from `src/lib/auth.ts`.

**Database**: Prisma 6 + PostgreSQL. Three models:
- `User` — app users with hashed passwords and roles
- `AppConfig` — singleton row (id=1) holding the clan tag
- `PlayerStatus` — per-player active/inactive flag keyed by CoC player tag (e.g. `#ABC123`)

**CoC API**: Wrapper in `src/lib/coc-api.ts`. Uses `COC_API_KEY` env var. Player/clan tags must be URL-encoded (`#` → `%23`). API keys are IP-restricted on the CoC developer portal — the server's IP must be whitelisted.

**Route groups**:
- `(auth)` — login page, no shared layout
- `(dashboard)` — all protected pages with navbar layout

## Environment variables (.env)

```
DATABASE_URL="postgresql://user:pass@host:5432/cocapp"
NEXTAUTH_SECRET="..."
NEXTAUTH_URL="http://localhost:3000"
COC_API_KEY="..."         # JWT token from developer.clashofclans.com
```

## Key files

- `src/lib/auth.ts` — NextAuth config, JWT/session callbacks
- `src/lib/coc-api.ts` — CoC API fetch wrapper
- `src/lib/prisma.ts` — PrismaClient singleton
- `src/middleware.ts` — route protection
- `prisma/schema.prisma` — DB schema
- `prisma.config.ts` — Prisma CLI datasource config (Prisma 6)
