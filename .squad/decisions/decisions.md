# Team Decisions

## Decision: Monorepo Structure & Tooling

**Date:** 2025-01-01  
**Author:** Ripley (Lead)  
**Status:** Active

### Context
Scaffolding the Metacritic Tracker app from scratch.

### Decisions
1. **npm workspaces** monorepo with three packages: `client`, `server`, `shared`
2. **Shared types package** (`@metacritic-tracker/shared`) — all domain types live here, imported by both client and server via workspace dependency `"*"`
3. **Tailwind CSS v4** with `@tailwindcss/vite` plugin (not PostCSS config) — uses `@import "tailwindcss"` syntax
4. **React 19** with `react-router-dom` v7 for client routing
5. **Express 4** with `better-sqlite3` for server; `tsx` + `nodemon` for dev, `tsc` for build
6. **Vite proxy** — client proxies `/api` to `http://localhost:3001` in dev mode
7. **TypeScript composite projects** — each package is `composite: true` with root project references

### Implications
- All agents importing domain types must use `@metacritic-tracker/shared`
- Server endpoints should be prefixed with `/api/` to match Vite proxy
- Build order matters: shared → server → client (handled by root build script)
