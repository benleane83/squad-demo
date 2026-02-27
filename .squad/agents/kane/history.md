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



### Scraper + API (Phase 3 & 4 Complete)
- **Scraper service**: `server/src/services/scraper.ts` — cheerio-based parser targeting Metacritic browse pages. Multiple CSS selector fallbacks for resilience. 2-second rate limit, polite UA. Returns empty array on failure (seed data covers dev needs).
- **Scrape orchestrator**: `server/src/services/scrapeOrchestrator.ts` — `scrapeAll()` and `scrapeCategory()` functions that scrape and upsert into DB.
- **Cron**: Optional daily cron at 6 AM via `ENABLE_CRON=true` env var. Disabled by default.
- **API routes**: `server/src/routes/releases.ts` — full REST API:
  - `GET /api/releases` — paginated list with category/genre/minScore/search/date/sort filters
  - `GET /api/releases/radar` — Release Radar (recent + high score + genre filter)
  - `GET /api/releases/:id` — single release (404 if missing)
  - `GET /api/genres` — distinct genres
  - `GET /api/categories` — categories with counts
  - `POST /api/scrape` — on-demand scrape trigger (optional category body param)
- **Error middleware**: Catches unhandled errors and returns JSON `{ error }` with 500 status.
- **Cheerio type gotcha**: `cheerio.Element` is not exported in cheerio v1.0; use `ReturnType<typeof $>` for Cheerio selection types.
- **Sort**: SQL handles date sort by default; score and title sort are applied in-memory after query. Fine for current dataset size.

### Monorepo Scaffolding (Ripley Completed)
- **Architecture**: npm workspaces monorepo with 3 packages: `client/`, `server/`, `shared/`
- **Shared types**: `@metacritic-tracker/shared` — canonical domain types (Category, Release, UserProfile, UserReaction) in `shared/src/types.ts`
- **Client**: React 19 + Vite 6 + Tailwind CSS v4 (`@tailwindcss/vite` plugin). Listens on :5173.
- **Dev environment**: `npm run dev` runs both client and server concurrently (client :5173, server :3001)
- **Vite proxy**: `/api` proxies to `http://localhost:3001` in dev mode
- **Ready for**: Frontend routing, component architecture, form handling

