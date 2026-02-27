# Dallas — History

## Project Context
**Project:** Metacritic Tracker — personalized dashboard for tracking Games, Movies, TV, Music releases with scores, dates, review links, and personal status tracking (Watched/Interested/Not Interested) plus new release alerts.
**Stack:** React, Node.js, Tailwind CSS
**User:** Ben Leane

## Learnings
- Profile state uses React Context (`client/src/context/ProfileContext.tsx`) with localStorage persistence under key `metacritic-tracker-profile`. Exposed via `useProfile()` hook in `client/src/hooks/useProfile.ts`.
- Reactions tracked per-release in localStorage (`metacritic-tracker-reactions`) via `useReactions()` hook (`client/src/hooks/useReactions.ts`). Shape: `Record<number, { status, updatedAt }>`.
- Shared types (`@metacritic-tracker/shared`) already provide `UserProfile`, `Category`, `ReactionStatus`, `UserReaction` — imported directly, no local duplication.
- Layout component (`client/src/components/Layout.tsx`) owns the nav bar with responsive hamburger menu. Dark theme: `bg-gray-900 text-white` base, nav is `bg-gray-950`.
- Profile settings page at `/profile` (`client/src/pages/ProfilePage.tsx`) with card-based sections: streaming services, expandable genre prefs per category, score slider, reaction summary.
- App shell (`client/src/App.tsx`) wraps everything in `ProfileProvider` → `Layout` → `Routes`. `/` redirects to `/browse`.
- API client (`client/src/api/releases.ts`) provides typed fetch wrappers for `/api/releases`, `/api/genres`, `/api/categories`, `/api/scrape`, and `/api/releases/radar`. Uses native fetch.
- BrowsePage (`client/src/pages/BrowsePage.tsx`): Full filter bar with debounced search, genre multi-select, min-score slider, sort dropdown, category tabs with counts, reaction filter. Responsive 3/2/1 grid with skeleton loading and empty state. URL params used for filter state. Load-more pagination.
- ReleasePage (`client/src/pages/ReleasePage.tsx`): Detail view at `/release/:id` with large thumbnail, score badge, genres, platforms, summary, Metacritic link, back button, and full-mode ReactionButtons.
- ReleaseCard (`client/src/components/ReleaseCard.tsx`): Card component with thumbnail, category/score badges, date, genres (first 3), hover scale effect, compact ReactionButtons. Click navigates to detail page.
- ReactionButtons (`client/src/components/ReactionButtons.tsx`): Three-button toggle (👀 Interested, ✅ Watched, 🚫 Not Interested). Compact mode (emoji only) for cards, full mode (with labels) for detail. Uses `useReactions` hook. Click active reaction clears it.
- Reaction filter on BrowsePage: client-side filtering by reaction status (Interested only, Watched only, Hide Not Interested).
- Tailwind v4 via `@tailwindcss/vite` plugin — no tailwind.config file needed, just `@import "tailwindcss"` in index.css.

- **API response unwrapping**: Server endpoints `/api/genres` and `/api/categories` return wrapped objects (`{ genres: [...] }` and `{ categories: {...} }`), not raw values. The `fetchGenres()` and `fetchCategories()` functions in `client/src/api/releases.ts` must unwrap these (e.g., `data.genres`, `data.categories`) before returning. Returning the raw `res.json()` caused the Browse page to crash because `.map()` was called on an object instead of an array. Always check the actual API response shape when wiring up new endpoints. **Fixed in Phase 11 — Browse page crash resolved, 25 tests pass.**

### Cross-Team Notes
- **Kane (Backend)**: Database has 20 seeded releases across 4 categories (Games, Movies, TV, Music). Release data is available via query helpers in `server/src/db/queries.ts`. Scraper now correctly handles Metacritic URL changes and redirect detection; music category relies on seed data as Metacritic removed music browse.
- **Integration Point**: `useReactions()` hook needs a backend endpoint GET `/api/reactions` to fetch server-side saved reactions, and POST `/api/reactions` to persist user reactions durably.



### Monorepo Scaffolding (Ripley Completed)
- **Architecture**: npm workspaces monorepo with 3 packages: `client/`, `server/`, `shared/`
- **Shared types**: `@metacritic-tracker/shared` — canonical domain types (Category, Release, UserProfile, UserReaction) in `shared/src/types.ts`
- **Server**: Express 4 + better-sqlite3 + cheerio. Listens on PORT 3002.
- **Dev environment**: `npm run dev` runs both client and server concurrently (client :5173, server :3002)
- **API routing**: Server routes should use `/api/` prefix to match Vite proxy
- **Ready for**: Endpoint implementation (GET /api/releases, POST /api/reactions, etc.)

### Phase 8: Release Radar Dashboard
- **RadarPage** (`client/src/pages/RadarPage.tsx`): Fetches `/api/releases/radar` with user profile prefs (flattened genres, minScore, days=7). Groups results by category in horizontal-scroll sections. Inline score threshold slider with 300ms debounced re-fetch. Empty state links to /profile.
- **DashboardPage** (`client/src/pages/DashboardPage.tsx`): Landing overview at `/dashboard` with radar count preview card, reaction summary counts, Recently Watched (last 5), and Interested list (up to 10). Fetches all releases and cross-references with localStorage reactions.
- **Radar badge** (`client/src/hooks/useRadarBadge.ts`): `useRadarBadge` hook fetches radar data and compares `createdAt` against `metacritic-tracker-radar-last-viewed` localStorage timestamp. Layout shows indigo dot on "Release Radar" nav link when unseen items exist. `markRadarViewed()` exported for RadarPage to call on mount; dispatches custom event so Layout clears badge immediately.
- **API update** (`client/src/api/releases.ts`): Added `RadarParams` interface with `genres`, `minScore`, `days`, `category` fields, replacing generic `ReleasesParams` on `fetchRadarReleases`.
- **Routing**: `/` now redirects to `/dashboard` instead of `/browse`. Dashboard nav link updated to `/dashboard` for proper active state. Placeholder route for `/radar` replaced with real component.

