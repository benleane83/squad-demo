import { describe, it, expect, beforeAll, vi } from 'vitest';
import express from 'express';
import request from 'supertest';
import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

let db: Database.Database;

vi.mock('../db/index', () => ({
  getDb: () => db,
  initDb: () => db,
}));

import { upsertRelease } from '../db/queries';
import releasesRouter from '../routes/releases';

let app: express.Express;

beforeAll(() => {
  db = new Database(':memory:');
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  const migrationSql = fs.readFileSync(
    path.join(__dirname, '../db/migrations/001_releases.sql'),
    'utf-8',
  );
  db.exec(migrationSql);

  // Seed test data
  const releases = [
    {
      title: 'Elden Ring DLC',
      category: 'game',
      score: 94,
      release_date: '2024-06-21',
      metacritic_url: 'https://www.metacritic.com/game/elden-ring-dlc',
      summary: 'A massive expansion to the award-winning action RPG.',
      genres: '["Action RPG", "Open World"]',
      platforms: '["PC", "PS5"]',
    },
    {
      title: 'Dune: Part Two',
      category: 'movie',
      score: 89,
      release_date: '2024-03-01',
      metacritic_url: 'https://www.metacritic.com/movie/dune-2',
      summary: 'Paul Atreides unites with the Fremen.',
      genres: '["Sci-Fi", "Adventure"]',
      platforms: '[]',
    },
    {
      title: 'Low Score Show',
      category: 'tv',
      score: 40,
      release_date: '2024-01-15',
      metacritic_url: 'https://www.metacritic.com/tv/low-show',
      summary: 'Not a great show.',
      genres: '["Drama"]',
      platforms: '[]',
    },
    {
      title: 'Brat Album',
      category: 'music',
      score: 95,
      release_date: new Date().toISOString().split('T')[0],
      metacritic_url: 'https://www.metacritic.com/music/brat',
      summary: 'A bold pop album.',
      genres: '["Pop", "Electronic"]',
      platforms: '[]',
    },
  ];
  for (const r of releases) {
    upsertRelease(r);
  }

  // Build Express app for testing
  app = express();
  app.use(express.json());
  app.use('/api', releasesRouter);
});

describe('GET /api/releases', () => {
  it('returns releases array with correct shape', async () => {
    const res = await request(app).get('/api/releases');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('releases');
    expect(Array.isArray(res.body.releases)).toBe(true);
    expect(res.body.releases.length).toBeGreaterThan(0);

    const release = res.body.releases[0];
    expect(release).toHaveProperty('id');
    expect(release).toHaveProperty('title');
    expect(release).toHaveProperty('category');
    expect(release).toHaveProperty('score');
    expect(release).toHaveProperty('release_date');
  });

  it('filters by category', async () => {
    const res = await request(app).get('/api/releases?category=game');
    expect(res.status).toBe(200);
    expect(res.body.releases.length).toBeGreaterThanOrEqual(1);
    for (const r of res.body.releases) {
      expect(r.category).toBe('game');
    }
  });

  it('filters by minScore', async () => {
    const res = await request(app).get('/api/releases?minScore=80');
    expect(res.status).toBe(200);
    expect(res.body.releases.length).toBeGreaterThanOrEqual(1);
    for (const r of res.body.releases) {
      expect(r.score).toBeGreaterThanOrEqual(80);
    }
  });

  it('filters by search text', async () => {
    const res = await request(app).get('/api/releases?search=Elden');
    expect(res.status).toBe(200);
    expect(res.body.releases.length).toBe(1);
    expect(res.body.releases[0].title).toContain('Elden');
  });
});

describe('GET /api/releases/:id', () => {
  it('returns a single release', async () => {
    // Get an ID first
    const listRes = await request(app).get('/api/releases');
    const id = listRes.body.releases[0].id;

    const res = await request(app).get(`/api/releases/${id}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('release');
    expect(res.body.release.id).toBe(id);
  });

  it('returns 404 for non-existent ID', async () => {
    const res = await request(app).get('/api/releases/99999');
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('error');
  });

  it('returns 400 for invalid ID', async () => {
    const res = await request(app).get('/api/releases/abc');
    expect(res.status).toBe(400);
  });
});

describe('GET /api/releases/radar', () => {
  it('returns radar results', async () => {
    const res = await request(app).get('/api/releases/radar?minScore=70&days=30');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('releases');
    expect(Array.isArray(res.body.releases)).toBe(true);
  });
});

describe('GET /api/genres', () => {
  it('returns genres array', async () => {
    const res = await request(app).get('/api/genres');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('genres');
    expect(Array.isArray(res.body.genres)).toBe(true);
    expect(res.body.genres.length).toBeGreaterThan(0);
  });
});

describe('GET /api/categories', () => {
  it('returns categories with counts', async () => {
    const res = await request(app).get('/api/categories');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('categories');
    expect(Array.isArray(res.body.categories)).toBe(true);

    for (const cat of res.body.categories) {
      expect(cat).toHaveProperty('category');
      expect(cat).toHaveProperty('count');
    }
  });
});
