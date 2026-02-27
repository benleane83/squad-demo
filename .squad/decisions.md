# Decisions

> Team decisions are recorded here. Append-only — never edit past entries.

---

## Decision: API & Scraper Design Choices

**Author:** Kane (Backend Dev)
**Date:** Phase 3–4

### API Pagination
- `GET /api/releases` returns `{ releases, total, limit, offset }` shape.
- Default limit: 50, max: 200. Offset-based pagination.
- Default sort: `release_date DESC`.

### Scraper Architecture
- Scraper returns empty array on failure — does not throw. This means the DB seed data is the reliable source during development.
- Real scraping is best-effort; Metacritic may block or change HTML structure. Multiple CSS selector fallbacks are tried in order.
- Rate limit: 2 seconds between HTTP requests.

### Cron
- Disabled by default (`ENABLE_CRON=false` in `.env.example`). Must be opted in.
- Runs at 6:00 AM daily when enabled.

### Route Mounting
- All API routes mounted under `/api` prefix in `server/src/index.ts`.
- `/api/releases/radar` is registered before `/api/releases/:id` to avoid route collision.

### POST /api/scrape
- On-demand scrape endpoint accepts optional `{ category }` body.
- Returns `{ message, count }`.

---

## Decision: Browse UI Architecture

**Author:** Dallas (Frontend Dev)
**Date:** Phase 6-7 delivery

### Decisions Made

1. **URL-based filter state** — BrowsePage stores all filter/sort state in URL search params (`?category=game&search=zelda&sort=score-desc`). This enables deep-linking and browser back/forward to work with filters.

2. **Client-side reaction filtering** — Reaction status lives in localStorage, so the "filter by reaction" feature filters the already-fetched releases client-side rather than sending reaction data to the server.

3. **`/` redirects to `/browse`** — The root route now redirects to `/browse` via `<Navigate>` rather than showing a separate Dashboard placeholder. Dashboard can be re-added later at `/`.

4. **ReactionButtons has compact/full modes** — `compact` prop renders emoji-only buttons for card grid; full mode (default) shows emoji + label text. This keeps the card layout clean.

5. **API client uses native fetch** — No axios dependency; `client/src/api/releases.ts` wraps fetch with typed returns. Errors throw, callers catch.

---
