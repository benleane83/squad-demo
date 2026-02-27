# Decision: Metacritic Scraper URL Pattern Update

**Author:** Kane (Backend Dev)
**Date:** 2025-01-20
**Requested by:** Ben Leane (bug report)

## Context
The scraper was returning zero results for game, movie, and TV categories. The short `/browse/{category}/` URL pattern returned empty card grids (200 OK but no product cards). Additionally, `/browse/music/` was redirecting to `/browse/game/`, causing music results to be mislabeled games.

## Decision
Updated `CATEGORY_PATHS` in `server/src/services/scraper.ts` to use the full Metacritic browse URL pattern:

```
/browse/{category}/all/all/current-year/new/?page=1
```

- `all/all` = genre/platform filters (no filtering)
- `current-year` = scoped to current year's releases
- `new` = sorted by newest first
- `?page=1` = first page of results

Music path updated to match the same pattern but will still be caught by the existing cross-category redirect detection since Metacritic redirects `/browse/music/...` to `/browse/game/...`.

## Verification
- Movie URL returns HTTP 200 with 288 `.c-finderProductCard` elements — existing CSS selectors work without changes.
- 25/26 server tests pass; 1 pre-existing failure in `GET /api/categories` (unrelated API shape mismatch).

## Impact
- No API contract changes
- No schema changes
- Existing CSS selector fallbacks in `parseReleasesFromHTML` continue to work
