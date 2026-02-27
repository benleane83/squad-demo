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
6. **Vite proxy** — client proxies `/api` to `http://localhost:3002` in dev mode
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

## Decision: Radar badge uses localStorage + custom DOM event

**By:** Dallas (Frontend Dev)
**Date:** 2025-01-20
**Status:** Implemented

### Context
Phase 8 — Release Radar Dashboard

### Decision

The radar notification badge (unseen-releases dot on the nav) uses:
- `localStorage` key `metacritic-tracker-radar-last-viewed` to persist the last-viewed timestamp across sessions
- A custom DOM event (`radar-viewed`) to let the Layout component clear its badge immediately when RadarPage mounts, without needing a shared React context

### Rationale

A full RadarContext was considered but would add provider nesting and force all components under it to re-render on radar state changes. Since only the Layout (badge) and RadarPage (mark viewed) need to communicate, and they're already mounted simultaneously, a lightweight custom event is simpler and avoids extra context plumbing.

### Impact

- If a future feature needs radar state in more places, consider promoting to a context
- The `useRadarBadge` hook fires a fetch on mount in Layout — acceptable since radar data is small, but could be optimized with caching if release count grows significantly
- Home route changed from `/browse` to `/dashboard` — all nav links and redirects updated accordingly

## Decision: Test Infrastructure Choices

**Author:** Lambert (Tester)  
**Date:** 2025-07-17  
**Status:** Implemented

### Context
Phase 9 required full-stack test infrastructure for the Metacritic Tracker.

### Decisions

1. **Vitest** for both server and client (consistent tooling, fast, native ESM support, works with Vite).
2. **In-memory SQLite** for backend tests — uses `vi.mock('../db/index')` to inject a `:memory:` database. This keeps tests isolated from seed/production data and runs fast with no file cleanup needed.
3. **supertest** for API integration tests — tests Express routes without starting the HTTP server.
4. **@testing-library/react + jsdom** for frontend component tests — standard React testing approach.
5. **Root test script** targets only `client` and `server` workspaces (`-w client -w server`) since `shared` has no tests.

### Test Coverage
- **Backend:** 26 tests (16 DB unit tests + 10 API integration tests)
- **Frontend:** 25 tests (4 ProfileContext + 5 useReactions + 11 ReleaseCard + 5 ReactionButtons)
- **Total:** 51 tests, all passing

### Impact
- All test files live in `__tests__/` directories alongside source code
- Test environment uses Vitest config with jsdom for frontend
- Backend tests inject mocked in-memory database automatically
- CI/CD pipelines can run `npm test` for full suite

## Decision: Scraper URL Fix & Music Category Limitation

**Author:** Kane (Backend Dev)  
**Date:** 2025-07-15  
**Status:** Implemented

### Context
The on-demand scraper reported 24 music releases but 0 for game, movie, and TV — the exact opposite of what should happen.

### Root Cause
1. **Wrong URL paths**: The scraper used `/browse/{category}/all/date/` which Metacritic no longer supports. All 4 categories returned "No Results Found" (HTTP 200, empty card grid).
2. **Silent redirect mislabeling**: `/browse/music/all/date/` 301-redirected to `/browse/game/`, and `fetch()` followed the redirect silently. The 24 game results were parsed and labeled as "music".

### Changes Made
- **Fixed URL paths** in `CATEGORY_PATHS`: Changed from `/browse/{category}/all/date/` to `/browse/{category}/` for all categories.
- **Added redirect detection** in `fetchPage()`: Compares the requested URL path against the final response URL path. If they differ (cross-category redirect), returns `null` instead of wrong-category HTML.

### Known Limitation: Music Category
Metacritic has removed the music browse page. `/browse/music/` now 301-redirects to `/browse/game/`. The scraper correctly detects this and returns empty results for music. **Music releases depend entirely on seed data.** If Metacritic restores music browse, the scraper will automatically pick it up since the URL and selectors are already in place.

### Impact
- Game, movie, TV scraping now works (24 results each from Metacritic browse pages)
- Music scraping returns 0 results (by design — redirect detected and skipped)
- Seed data (20 releases across all 4 categories) remains unaffected in DB
- All 26 existing tests pass

## Decision: Final Polish Patterns

**Author:** Ripley (Lead)  
**Date:** Phase 10  
**Status:** Implemented

### ErrorBoundary placement
- ErrorBoundary wraps `<Routes>` inside `<Layout>`, not at the `<App>` level. This ensures the nav/header remain visible when a page crashes, so the user can still navigate away.

### Dark mode approach
- No Tailwind `darkMode` config needed (v4 doesn't use tailwind.config). The app is always-dark via hardcoded utility classes. `class="dark"` on `<html>` is set for any future `dark:` variant usage.

### Data refresh UX
- Refresh button uses an inline notification banner (auto-dismissing after 4s) instead of a toast library. This avoids a new dependency and keeps the UI simple. The notification sits between the nav and main content area.
