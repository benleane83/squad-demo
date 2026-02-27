# Kane — History

## Project Context
**Project:** Metacritic Tracker — personalized dashboard for tracking Games, Movies, TV, Music releases with scores, dates, review links, and personal status tracking (Watched/Interested/Not Interested) plus new release alerts.
**Stack:** React, Node.js, Tailwind CSS
**User:** Ben Leane

## Learnings
- **DB singleton pattern**: `server/src/db/index.ts` exports `initDb()` and `getDb()`. Call `initDb()` once at server start; use `getDb()` everywhere else.
- **Migration system**: SQL files in `server/src/db/migrations/` run in alphabetical order, tracked by `_migrations` table. WAL mode enabled for concurrent reads.
- **JSON-in-TEXT columns**: `genres` and `platforms` are stored as JSON arrays in TEXT columns. Queried via `LIKE '%"genre"%'` pattern.
- **Upsert by URL**: `upsertRelease()` uses `ON CONFLICT(metacritic_url)` so re-scraping the same page updates existing rows.
- **Key files**: `server/src/db/index.ts` (init), `server/src/db/queries.ts` (helpers), `server/src/db/migrations/001_releases.sql` (schema), `server/src/db/seed.ts` (sample data).
- **DB location**: `server/data/metacritic.db` — gitignored. Directory created automatically on init.
- **Seed script**: `cd server && npm run seed` populates 20 sample releases across all 4 categories.

### Cross-Team Notes
- **Dallas (Frontend)**: Uses `useReactions()` hook to track per-release reaction state (status + updatedAt) in localStorage. This integrates with Kane's release data via release IDs.
- **Integration Point**: GET `/api/releases` endpoint should return full `releases` table; POST `/api/reactions` should accept `{ releaseId, status }` payload and update reactions context.



### Monorepo Scaffolding (Ripley Completed)
- **Architecture**: npm workspaces monorepo with 3 packages: `client/`, `server/`, `shared/`
- **Shared types**: `@metacritic-tracker/shared` — canonical domain types (Category, Release, UserProfile, UserReaction) in `shared/src/types.ts`
- **Client**: React 19 + Vite 6 + Tailwind CSS v4 (`@tailwindcss/vite` plugin). Listens on :5173.
- **Dev environment**: `npm run dev` runs both client and server concurrently (client :5173, server :3001)
- **Vite proxy**: `/api` proxies to `http://localhost:3001` in dev mode
- **Ready for**: Frontend routing, component architecture, form handling

