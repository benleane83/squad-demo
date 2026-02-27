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
- **Key files**: `server/src/db/index.ts` (init), `server/src/db/queries.ts` (helpers), `server/src/db/migrations/001_releases.sql` (schema).
- **DB location**: `server/data/metacritic.db` — gitignored. Directory created automatically on init.
- **Seed data removed**: `server/src/db/seed.ts` gutted — no longer contains sample releases. The `npm run seed` script now prints a message pointing to `/api/scrape`. DB is populated exclusively via scraping (POST `/api/scrape` or cron). Music category returns empty since Metacritic removed the browse page.

### Cross-Team Notes
- **Dallas (Frontend)**: API response unwrapping issue fixed; Browse page no longer crashes on fetchGenres/fetchCategories. Dallas now correctly unwraps data.genres and data.categories before using. Dallas fixed 2 functions, 25 tests pass.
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
- **Metacritic URL pattern (2025 fix)**: The short `/browse/{category}/` path returns no results for game/tv/movie. The working pattern is `/browse/{category}/all/all/current-year/new/?page=1`. The `all/all` segments are genre/platform filters, `current-year` scopes to this year, `new` sorts newest-first. Music still redirects to game. Verified movie URL returns 200 OK with 288 `.c-finderProductCard` cards.
- **Sort**: SQL handles date sort by default; score and title sort are applied in-memory after query. Fine for current dataset size.
- **Metacritic URL structure (2025)**: Browse pages use `/browse/{category}/` — the old `/browse/{category}/all/date/` pattern returns "No Results Found" (200 OK with empty card grid). Game, movie, and TV all use `.c-finderProductCard` CSS class for product cards on their browse pages. Music (`/browse/music/`) is no longer a valid Metacritic category — it 301-redirects to `/browse/game/`. The scraper now detects cross-category redirects (comparing requested vs final URL path) and returns empty rather than mislabeling results. Music releases rely on seed data as fallback. **Fixed in Phase 11 — Scraper correctly handles all categories, 26 tests pass.**

### NUXT-Based Scraper Rewrite (Phase 12)
- **Primary extraction**: `parseReleasesFromNuxtData()` extracts structured release data from the `window.__NUXT__` SSR payload embedded in Metacritic HTML pages. Uses `new Function()` to evaluate the self-executing NUXT function, then navigates to `finder.items` via recursive key search (`findNestedKey`).
- **Fallback preserved**: Old HTML card parsing renamed to `parseReleasesFromHTMLFallback()` — used automatically if NUXT extraction returns null (e.g. NUXT structure changes, no script tag found).
- **Richer data from NUXT**: Unlike HTML scraping, NUXT data provides: description, genres (with names), platforms (with names), structured critic scores, and image CDN paths. HTML cards had `src=""` on images (client-side lazy loading), making thumbnails unreliable.
- **Image CDN pattern**: `https://www.metacritic.com/a/img/catalog{item.image.bucketPath}` — verified working. Only constructed when `bucketPath` exists, else null.
- **Category from URL, not data**: We use the category being scraped (from URL), not `item.type`, to avoid any mismatch if Metacritic's type field doesn't match our Category enum.
- **No interface changes**: `ScrapedRelease` interface unchanged. Public API (`scrapeCategory`, `scrapeAllCategories`) signatures unchanged. 25/26 tests pass (1 pre-existing failure unrelated to scraper).

### Monorepo Scaffolding (Ripley Completed)
- **Architecture**: npm workspaces monorepo with 3 packages: `client/`, `server/`, `shared/`
- **Shared types**: `@metacritic-tracker/shared` — canonical domain types (Category, Release, UserProfile, UserReaction) in `shared/src/types.ts`
- **Client**: React 19 + Vite 6 + Tailwind CSS v4 (`@tailwindcss/vite` plugin). Listens on :5173.
- **Dev environment**: `npm run dev` runs both client and server concurrently (client :5173, server :3002)
- **Vite proxy**: `/api` proxies to `http://localhost:3002` in dev mode
- **Ready for**: Frontend routing, component architecture, form handling

