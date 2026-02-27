# Kane — History

## Project Context
**Project:** Metacritic Tracker — personalized dashboard for tracking Games, Movies, TV, Music releases with scores, dates, review links, and personal status tracking (Watched/Interested/Not Interested) plus new release alerts.
**Stack:** React, Node.js, Tailwind CSS
**User:** Ben Leane

## Learnings

### Monorepo Scaffolding (Ripley Completed)
- **Architecture**: npm workspaces monorepo with 3 packages: `client/`, `server/`, `shared/`
- **Shared types**: `@metacritic-tracker/shared` — canonical domain types (Category, Release, UserProfile, UserReaction) in `shared/src/types.ts`
- **Client**: React 19 + Vite 6 + Tailwind CSS v4 (`@tailwindcss/vite` plugin). Listens on :5173.
- **Dev environment**: `npm run dev` runs both client and server concurrently (client :5173, server :3001)
- **Vite proxy**: `/api` proxies to `http://localhost:3001` in dev mode
- **Ready for**: Frontend routing, component architecture, form handling

