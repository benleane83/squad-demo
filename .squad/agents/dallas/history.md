# Dallas — History

## Project Context
**Project:** Metacritic Tracker — personalized dashboard for tracking Games, Movies, TV, Music releases with scores, dates, review links, and personal status tracking (Watched/Interested/Not Interested) plus new release alerts.
**Stack:** React, Node.js, Tailwind CSS
**User:** Ben Leane

## Learnings

### Monorepo Scaffolding (Ripley Completed)
- **Architecture**: npm workspaces monorepo with 3 packages: `client/`, `server/`, `shared/`
- **Shared types**: `@metacritic-tracker/shared` — canonical domain types (Category, Release, UserProfile, UserReaction) in `shared/src/types.ts`
- **Server**: Express 4 + better-sqlite3 + cheerio. Listens on PORT 3001.
- **Dev environment**: `npm run dev` runs both client and server concurrently (client :5173, server :3001)
- **API routing**: Server routes should use `/api/` prefix to match Vite proxy
- **Ready for**: Endpoint implementation (GET /api/releases, POST /api/reactions, etc.)

