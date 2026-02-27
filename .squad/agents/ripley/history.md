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

