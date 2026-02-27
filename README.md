# 🎬 Metacritic Tracker

A personalized dashboard for tracking **Games**, **Movies**, **TV**, and **Music** releases from Metacritic. Browse upcoming and recent releases, see score badges at a glance, react with interest levels, and get alerted to new drops via Release Radar.

## ✨ Features

- **Browse Releases** — filter by category, genre, score, date, and search text with URL-based filter state
- **Score Badges** — color-coded Metacritic scores (green/yellow/red/gray)
- **Reaction System** — mark releases as Interested, Watched, or Not Interested (persisted in localStorage)
- **Release Radar** — personalized feed of new high-scoring releases matching your preferences
- **Profile Preferences** — set favorite genres, minimum score threshold, and streaming services
- **Dark Theme** — full dark UI out of the box
- **On-Demand Scraping** — refresh data from Metacritic with one click

## 🏗️ Architecture

Monorepo (npm workspaces) with three packages:

```
metacritic-tracker/
├── client/          React + Vite + Tailwind CSS frontend
├── server/          Express + SQLite backend with scraper
└── shared/          Shared TypeScript types
```

## 🚀 Quick Start

```bash
npm install
cd server && npm run seed   # populate sample data
cd ..
npm run dev                 # starts client on :5173 and server on :3001
```

## 🛠️ Tech Stack

| Layer     | Technology                          |
| --------- | ----------------------------------- |
| Frontend  | React 19, Vite 6, Tailwind CSS v4  |
| Backend   | Express 4, better-sqlite3           |
| Scraper   | cheerio, node-fetch                 |
| Types     | TypeScript 5 (shared package)       |
| Testing   | Vitest, Testing Library, supertest  |
| Dev Tools | concurrently, nodemon, tsx          |

## 📂 Project Structure

```
├── client/
│   └── src/
│       ├── api/              API client functions
│       ├── components/       Layout, ReleaseCard, ReactionButtons, ErrorBoundary
│       ├── context/          ProfileContext (localStorage-backed)
│       ├── hooks/            useRadarBadge, custom hooks
│       └── pages/            Dashboard, Browse, Release, Radar, Profile
├── server/
│   └── src/
│       ├── db/               SQLite schema, queries, seed data
│       ├── routes/           Express route handlers
│       └── services/         Scraper & orchestrator
├── shared/
│   └── src/types.ts          Category, Release, UserProfile, UserReaction
├── package.json              Root workspace config
└── tsconfig.json             Root TypeScript project references
```

## 📜 Available Scripts

| Command                  | Description                                    |
| ------------------------ | ---------------------------------------------- |
| `npm run dev`            | Start client (Vite :5173) and server (:3001)   |
| `npm run build`          | Build all packages (shared → server → client)  |
| `npm run lint`           | Type-check all packages with `tsc --noEmit`    |
| `npm test`               | Run all tests (client + server)                |
| `npm run seed -w server` | Seed the database with sample release data     |

## 🔌 API Endpoints

| Method | Endpoint              | Description                        |
| ------ | --------------------- | ---------------------------------- |
| GET    | `/api/health`         | Health check                       |
| GET    | `/api/releases`       | List releases (filters, sort, pagination) |
| GET    | `/api/releases/radar` | Release Radar (personalized feed)  |
| GET    | `/api/releases/:id`   | Single release detail              |
| GET    | `/api/genres`         | Distinct genre list                |
| GET    | `/api/categories`     | Category counts                    |
| POST   | `/api/scrape`         | Trigger on-demand scrape           |

## 📄 License

Private project — not licensed for redistribution.
