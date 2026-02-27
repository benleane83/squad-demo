# Decision: Remove Seed Data — Scrape-Only Population

**Author:** Kane (Backend Dev)
**Date:** Current phase

## Context
The app had 20 hardcoded demo releases in `server/src/db/seed.ts` across game, movie, tv, and music categories. These showed up alongside real scraped data, making the dashboard misleading.

## Decision
- Removed all seed/demo data from `seed.ts`. The file now contains only a comment explaining the change.
- Updated `npm run seed` to print a message directing users to `POST /api/scrape`.
- Deleted `server/data/metacritic.db` so it gets recreated fresh (schema-only) on next startup.
- Updated scraper comment to reflect that music no longer falls back to seed data.

## Consequence
- The app now shows **only real scraped releases**. First launch will have an empty DB until a scrape is triggered.
- Music category will be empty since Metacritic removed the music browse page (301 redirects to game).
- To populate: hit `POST /api/scrape` or enable `ENABLE_CRON=true`.
