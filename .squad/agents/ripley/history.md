# Ripley — History

## Project Context
**Project:** Metacritic Tracker — personalized dashboard for tracking Games, Movies, TV, Music releases with scores, dates, review links, and personal status tracking (Watched/Interested/Not Interested) plus new release alerts.
**Stack:** React, Node.js, Tailwind CSS
**User:** Ben Leane

## Learnings

### Monorepo Scaffolding (Initial Setup)
- **Architecture**: npm workspaces monorepo with 3 packages: `client/`, `server/`, `shared/`
- **Shared types**: `@metacritic-tracker/shared` — canonical domain types (Category, Release, UserProfile, UserReaction) in `shared/src/types.ts`
- **Server**: Express + better-sqlite3 + cheerio for scraping, `tsx` + `nodemon` for dev. Listens on PORT 3001.
- **Client**: React 19 + Vite 6 + Tailwind CSS v4 (`@tailwindcss/vite` plugin). Proxy `/api` → server.
- **Dev command**: `npm run dev` at root uses `concurrently` to run both client (Vite :5173) and server (Express :3001)
- **TypeScript**: Each package has its own `tsconfig.json` with `composite: true`; root tsconfig uses project references
- **Key file paths**: `shared/src/types.ts`, `server/src/index.ts`, `client/src/App.tsx`, `client/src/main.tsx`
- **Tailwind v4**: Uses `@import "tailwindcss"` (not v3 directives), and `@tailwindcss/vite` plugin (not postcss config)

### Final Polish (Phase 10)
- **README.md**: Comprehensive project README at repo root — title, features, architecture, quick start, tech stack table, project structure, scripts table, API endpoints table.
- **ErrorBoundary**: Class-based React error boundary at `client/src/components/ErrorBoundary.tsx`. Wraps `<Routes>` inside `App.tsx`. Shows "Something went wrong" with a "Try Again" button that resets state.
- **Refresh button**: Added to `Layout.tsx` nav bar — SVG refresh icon that calls `POST /api/scrape`, shows spinner while loading, displays an auto-dismissing inline notification banner on completion (4s timeout).
- **Dark mode**: App is always dark — hardcoded dark classes (bg-gray-900/bg-gray-950). Added `class="dark"` to `<html>` element and `bg-gray-900 text-white` to `<body>` in `index.html` to prevent flash of white.
- **E2E verification**: `npm install` (421 packages, 0 vulnerabilities), `npm run seed` (20 releases), `npm run dev` (Vite :5173 + Express :3001), `npm test` (51 tests: 25 client + 26 server — all pass).

