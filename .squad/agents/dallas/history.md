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
- App shell (`client/src/App.tsx`) wraps everything in `ProfileProvider` → `Layout` → `Routes`. Placeholder components for Dashboard, Browse, Release Radar.
- Tailwind v4 via `@tailwindcss/vite` plugin — no tailwind.config file needed, just `@import "tailwindcss"` in index.css.

### Cross-Team Notes
- **Kane (Backend)**: Database has 20 seeded releases across 4 categories (Games, Movies, TV, Music). Release data is available via query helpers in `server/src/db/queries.ts`.
- **Integration Point**: `useReactions()` hook needs a backend endpoint GET `/api/reactions` to fetch server-side saved reactions, and POST `/api/reactions` to persist user reactions durably.



### Monorepo Scaffolding (Ripley Completed)
- **Architecture**: npm workspaces monorepo with 3 packages: `client/`, `server/`, `shared/`
- **Shared types**: `@metacritic-tracker/shared` — canonical domain types (Category, Release, UserProfile, UserReaction) in `shared/src/types.ts`
- **Server**: Express 4 + better-sqlite3 + cheerio. Listens on PORT 3001.
- **Dev environment**: `npm run dev` runs both client and server concurrently (client :5173, server :3001)
- **API routing**: Server routes should use `/api/` prefix to match Vite proxy
- **Ready for**: Endpoint implementation (GET /api/releases, POST /api/reactions, etc.)

