# Team Decisions

## Decision: Monorepo Structure & Tooling

**Date:** 2025-01-01  
**Author:** Ripley (Lead)  
**Status:** Active

### Context
Scaffolding the Metacritic Tracker app from scratch.

### Decisions
1. **npm workspaces** monorepo with three packages: `client`, `server`, `shared`
2. **Shared types package** (`@metacritic-tracker/shared`) — all domain types live here, imported by both client and server via workspace dependency `"*"`
3. **Tailwind CSS v4** with `@tailwindcss/vite` plugin (not PostCSS config) — uses `@import "tailwindcss"` syntax
4. **React 19** with `react-router-dom` v7 for client routing
5. **Express 4** with `better-sqlite3` for server; `tsx` + `nodemon` for dev, `tsc` for build
6. **Vite proxy** — client proxies `/api` to `http://localhost:3001` in dev mode
7. **TypeScript composite projects** — each package is `composite: true` with root project references

### Implications
- All agents importing domain types must use `@metacritic-tracker/shared`
- Server endpoints should be prefixed with `/api/` to match Vite proxy
- Build order matters: shared → server → client (handled by root build script)

## Decision: Database Schema & Patterns

**By:** Kane  
**Date:** 2025-07-14  
**Status:** Implemented

### Context
Set up the SQLite database layer for Metacritic Tracker.

### Decisions

1. **SQLite with WAL mode** — Using better-sqlite3 with WAL journal for fast concurrent reads from the API while scraper writes.

2. **JSON-in-TEXT for arrays** — `genres` and `platforms` columns store JSON arrays as TEXT (e.g. `'["Action", "RPG"]'`). This avoids junction tables for what are essentially tag lists. Queried via LIKE pattern matching.

3. **Upsert by metacritic_url** — The `metacritic_url` column is UNIQUE, and `upsertRelease()` uses ON CONFLICT to update existing rows. This means the scraper can re-process pages idempotently.

4. **File-based migration system** — SQL files in `server/src/db/migrations/` are applied in alphabetical order, tracked in a `_migrations` table. Simple, no external dependency needed.

5. **DB file location** — `server/data/metacritic.db`, gitignored. Auto-created on first `initDb()` call.

### Impact
- API routes should use `getDb()` from `server/src/db/index.ts` for any direct queries, or the helpers in `queries.ts`.
- Scraper service should use `upsertRelease()` for writing results.
- Future migrations should follow the `NNN_description.sql` naming pattern.

## Decision: Profile UI Architecture

**Author:** Dallas (Frontend Dev)
**Date:** 2025-01-01

### Context
Built the user profile system and preferences UI for the Metacritic Tracker.

### Decisions
1. **Profile state via React Context + localStorage** — chose Context over a state library to stay lightweight. State persists to `metacritic-tracker-profile` on every change. If the app grows, this could migrate to Zustand without changing the hook API.
2. **Reactions stored separately** — reactions use their own localStorage key (`metacritic-tracker-reactions`) and hook so they're decoupled from profile prefs. This means the Browse/Dashboard pages can import `useReactions` without pulling in profile context.
3. **Layout component owns the nav** — all routes render inside `<Layout>` which provides the nav bar and max-width container. Pages don't need to worry about shell chrome.
4. **Shared types imported directly** — no local type duplication; `UserProfile`, `Category`, `ReactionStatus` all come from `@metacritic-tracker/shared`.
5. **Expandable genre sections** — genres are grouped by category with toggle-to-expand so the page isn't overwhelming. Each category shows a "N selected" badge.
