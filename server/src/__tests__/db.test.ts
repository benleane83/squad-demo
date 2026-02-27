import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

const migrationSql = fs.readFileSync(
  path.join(__dirname, '../db/migrations/001_releases.sql'),
  'utf-8',
);

let db: Database.Database;

// Mock the db module before importing queries
vi.mock('../db/index', () => ({
  getDb: () => db,
  initDb: () => db,
}));

import {
  upsertRelease,
  getAllReleases,
  getReleaseById,
  getRadarReleases,
  getDistinctGenres,
  getDistinctCategories,
  type ReleaseInput,
} from '../db/queries';

beforeAll(() => {
  db = new Database(':memory:');
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.exec(migrationSql);
});

afterAll(() => {
  db.close();
});

const sampleRelease: ReleaseInput = {
  title: 'Test Game',
  category: 'game',
  score: 85,
  release_date: new Date().toISOString().split('T')[0],
  metacritic_url: 'https://www.metacritic.com/game/test-game',
  summary: 'A test game for unit testing.',
  genres: '["Action", "RPG"]',
  platforms: '["PC", "PS5"]',
};

describe('upsertRelease', () => {
  it('inserts a new release', () => {
    const result = upsertRelease(sampleRelease);
    expect(result.changes).toBe(1);

    const row = db.prepare('SELECT * FROM releases WHERE metacritic_url = ?').get(sampleRelease.metacritic_url) as any;
    expect(row).toBeTruthy();
    expect(row.title).toBe('Test Game');
    expect(row.score).toBe(85);
    expect(row.category).toBe('game');
  });

  it('updates an existing release on conflict', () => {
    const updated: ReleaseInput = {
      ...sampleRelease,
      title: 'Test Game Updated',
      score: 90,
    };
    const result = upsertRelease(updated);
    expect(result.changes).toBe(1);

    const row = db.prepare('SELECT * FROM releases WHERE metacritic_url = ?').get(sampleRelease.metacritic_url) as any;
    expect(row.title).toBe('Test Game Updated');
    expect(row.score).toBe(90);
  });
});

describe('getAllReleases', () => {
  beforeAll(() => {
    // Insert several releases for filter testing
    const releases: ReleaseInput[] = [
      {
        title: 'High Score Movie',
        category: 'movie',
        score: 95,
        release_date: '2024-06-01',
        metacritic_url: 'https://www.metacritic.com/movie/high-score',
        summary: 'An amazing movie.',
        genres: '["Drama"]',
      },
      {
        title: 'Low Score TV',
        category: 'tv',
        score: 30,
        release_date: '2024-03-15',
        metacritic_url: 'https://www.metacritic.com/tv/low-score',
        summary: 'A bad TV show.',
        genres: '["Comedy"]',
      },
      {
        title: 'Music Album Search',
        category: 'music',
        score: 72,
        release_date: '2024-08-20',
        metacritic_url: 'https://www.metacritic.com/music/search-album',
        summary: 'A unique findable album.',
        genres: '["Pop", "Electronic"]',
      },
    ];
    for (const r of releases) {
      upsertRelease(r);
    }
  });

  it('returns all releases with no filters', () => {
    const results = getAllReleases();
    expect(results.length).toBeGreaterThanOrEqual(4);
  });

  it('filters by category', () => {
    const results = getAllReleases({ category: 'movie' }) as any[];
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results.every((r: any) => r.category === 'movie')).toBe(true);
  });

  it('filters by minScore', () => {
    const results = getAllReleases({ minScore: 80 }) as any[];
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results.every((r: any) => r.score >= 80)).toBe(true);
  });

  it('filters by search text', () => {
    const results = getAllReleases({ search: 'unique findable' }) as any[];
    expect(results.length).toBe(1);
    expect(results[0].title).toBe('Music Album Search');
  });

  it('filters by genre', () => {
    const results = getAllReleases({ genre: 'Drama' }) as any[];
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results.every((r: any) => r.genres.includes('Drama'))).toBe(true);
  });

  it('respects limit and offset', () => {
    const results = getAllReleases({ limit: 2, offset: 0 }) as any[];
    expect(results.length).toBe(2);
  });

  it('combines multiple filters', () => {
    const results = getAllReleases({ category: 'music', minScore: 70 }) as any[];
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results.every((r: any) => r.category === 'music' && r.score >= 70)).toBe(true);
  });
});

describe('getReleaseById', () => {
  it('returns a release by ID', () => {
    const all = getAllReleases() as any[];
    const first = all[0];
    const found = getReleaseById(first.id) as any;
    expect(found).toBeTruthy();
    expect(found.id).toBe(first.id);
    expect(found.title).toBe(first.title);
  });

  it('returns undefined for non-existent ID', () => {
    const result = getReleaseById(99999);
    expect(result).toBeUndefined();
  });
});

describe('getRadarReleases', () => {
  beforeAll(() => {
    // Insert a recent high-score release
    const today = new Date().toISOString().split('T')[0];
    upsertRelease({
      title: 'Radar Hit',
      category: 'game',
      score: 88,
      release_date: today,
      metacritic_url: 'https://www.metacritic.com/game/radar-hit',
      summary: 'A new release that should show in radar.',
      genres: '["Action"]',
    });
  });

  it('returns releases with score >= minScore within date range', () => {
    const results = getRadarReleases(undefined, 70, 30) as any[];
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results.every((r: any) => r.score >= 70)).toBe(true);
  });

  it('respects genre filter', () => {
    const results = getRadarReleases(['Action'], 70, 30) as any[];
    expect(results.length).toBeGreaterThanOrEqual(1);
    for (const r of results) {
      expect(r.genres).toContain('Action');
    }
  });

  it('returns empty for very high minScore', () => {
    const results = getRadarReleases(undefined, 100, 1) as any[];
    expect(results.length).toBe(0);
  });
});

describe('getDistinctGenres', () => {
  it('returns an array of genre strings', () => {
    const genres = getDistinctGenres();
    expect(Array.isArray(genres)).toBe(true);
    expect(genres.length).toBeGreaterThan(0);
    expect(genres.includes('Action')).toBe(true);
  });
});

describe('getDistinctCategories', () => {
  it('returns categories with counts', () => {
    const categories = getDistinctCategories();
    expect(Array.isArray(categories)).toBe(true);
    expect(categories.length).toBeGreaterThan(0);
    for (const cat of categories) {
      expect(cat).toHaveProperty('category');
      expect(cat).toHaveProperty('count');
      expect(typeof cat.count).toBe('number');
    }
  });
});
