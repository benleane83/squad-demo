import { Router } from 'express';
import type { Category } from '@metacritic-tracker/shared';
import {
  getAllReleases,
  getReleaseById,
  getRadarReleases,
  getDistinctGenres,
  getDistinctCategories,
} from '../db/queries.js';
import { scrapeAll, scrapeCategory } from '../services/scrapeOrchestrator.js';

const router = Router();

function transformRelease(row: Record<string, unknown>): Record<string, unknown> {
  return {
    ...row,
    releaseDate: row.release_date,
    metacriticUrl: row.metacritic_url,
    thumbnailUrl: row.thumbnail_url,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    genres: typeof row.genres === 'string' ? JSON.parse(row.genres) : (row.genres ?? []),
    platforms: typeof row.platforms === 'string' ? JSON.parse(row.platforms) : (row.platforms ?? []),
  };
}

function countReleases(filters: Record<string, unknown>): number {
  // Re-use getAllReleases with a high limit to get total count.
  // A dedicated COUNT query would be more efficient at scale, but
  // this is fine for SQLite with the current dataset size.
  const all = getAllReleases({ ...filters, limit: 100000, offset: 0 }) as unknown[];
  return all.length;
}

// GET /api/releases — list with filters, sort, pagination
router.get('/releases', (req, res) => {
  const {
    category,
    genre,
    minScore,
    search,
    startDate,
    endDate,
    sort,
    order,
    limit: limitParam,
    offset: offsetParam,
  } = req.query;

  const limit = Math.min(Math.max(parseInt(limitParam as string, 10) || 50, 1), 200);
  const offset = Math.max(parseInt(offsetParam as string, 10) || 0, 0);

  const filters = {
    category: category as string | undefined,
    genre: genre as string | undefined,
    minScore: minScore ? Number(minScore) : undefined,
    search: search as string | undefined,
    dateFrom: startDate as string | undefined,
    dateTo: endDate as string | undefined,
    limit,
    offset,
  };

  const total = countReleases(filters);
  let releases = getAllReleases(filters) as Record<string, unknown>[];

  // Custom sort (default handled by query is release_date DESC)
  const sortField = (sort as string) || 'date';
  const sortOrder = ((order as string) || 'desc').toLowerCase();

  releases = releases.map(transformRelease);

  if (sortField === 'score') {
    releases.sort((a, b) => {
      const sa = (a.score as number) ?? -1;
      const sb = (b.score as number) ?? -1;
      return sortOrder === 'asc' ? sa - sb : sb - sa;
    });
  } else if (sortField === 'title') {
    releases.sort((a, b) => {
      const ta = (a.title as string).toLowerCase();
      const tb = (b.title as string).toLowerCase();
      return sortOrder === 'asc' ? ta.localeCompare(tb) : tb.localeCompare(ta);
    });
  }
  // 'date' sorting is already handled by the SQL ORDER BY

  res.json({ releases, total, limit, offset });
});

// GET /api/releases/radar — Release Radar (must be before :id to avoid matching)
router.get('/releases/radar', (req, res) => {
  const { genres, minScore, days, category } = req.query;

  const genreList = genres
    ? (genres as string).split(',').map((g) => g.trim()).filter(Boolean)
    : undefined;
  const min = minScore ? Number(minScore) : 70;
  const d = days ? Number(days) : 7;

  let results = getRadarReleases(genreList, min, d) as Record<string, unknown>[];

  results = results.map(transformRelease);

  if (category) {
    results = results.filter((r) => r.category === category);
  }

  res.json({ releases: results });
});

// GET /api/releases/:id — single release
router.get('/releases/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: 'Invalid release ID' });
    return;
  }

  const release = getReleaseById(id);
  if (!release) {
    res.status(404).json({ error: 'Release not found' });
    return;
  }

  res.json({ release: transformRelease(release as Record<string, unknown>) });
});

// GET /api/genres — distinct genres
router.get('/genres', (_req, res) => {
  const genres = getDistinctGenres();
  res.json({ genres });
});

// GET /api/categories — categories with counts
router.get('/categories', (_req, res) => {
  const rows = getDistinctCategories();
  const categories: Record<string, number> = {};
  for (const row of rows) {
    categories[row.category] = row.count;
  }
  res.json({ categories });
});

// POST /api/scrape — trigger on-demand scrape
router.post('/scrape', async (req, res, next) => {
  try {
    const { category } = req.body || {};

    if (category) {
      const validCategories: Category[] = ['game', 'movie', 'tv', 'music'];
      if (!validCategories.includes(category)) {
        res.status(400).json({ error: `Invalid category: ${category}` });
        return;
      }
      const count = await scrapeCategory(category as Category);
      res.json({ message: `Scrape complete for ${category}`, count });
    } else {
      const count = await scrapeAll();
      res.json({ message: 'Scrape complete for all categories', count });
    }
  } catch (err) {
    next(err);
  }
});

export default router;
