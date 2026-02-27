# Decision: NUXT SSR Data Extraction for Scraper

**Author:** Kane (Backend Dev)
**Date:** Phase 12

## Context

Metacritic browse pages are Nuxt.js SSR apps. The HTML `<img>` tags have `src=""` with `display:none` (client-side lazy loading), making cheerio-based image extraction unreliable. All structured release data is available in the `window.__NUXT__` SSR payload, which is richer than what HTML cards expose.

## Decision

Rewrote `server/src/services/scraper.ts` to use a two-tier extraction strategy:

1. **Primary: NUXT extraction** (`parseReleasesFromNuxtData`) — Parses the `window.__NUXT__` script tag, evaluates it with `new Function()`, and maps `finder.items` to `ScrapedRelease[]`. Provides title, description, genres, platforms, critic scores, release dates, and working thumbnail URLs via Metacritic's image CDN.

2. **Fallback: HTML card parsing** (`parseReleasesFromHTMLFallback`) — The original cheerio-based parsing, now a fallback if NUXT extraction returns null.

## Key Details

- **Image CDN**: `https://www.metacritic.com/a/img/catalog{bucketPath}` — verified HTTP 200.
- **Recursive key finder**: NUXT data structure can vary between deploys, so `findNestedKey()` locates `finder` and `items` dynamically.
- **Category from URL**: We trust the category from the URL being scraped, not `item.type` from NUXT data.
- **No breaking changes**: `ScrapedRelease` interface, public API signatures, and all existing tests unchanged.

## Risks

- `new Function()` evaluation of NUXT payload could break if Metacritic changes the script format. Fallback to HTML parsing mitigates this.
- NUXT data structure may shift between deploys — recursive key search handles this but could match wrong keys in theory.
