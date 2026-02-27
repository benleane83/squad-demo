import { getDb } from './index';

export interface ReleaseFilters {
  category?: string;
  genre?: string;
  minScore?: number;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  limit?: number;
  offset?: number;
}

export interface ReleaseInput {
  title: string;
  category: string;
  score?: number | null;
  release_date?: string | null;
  metacritic_url: string;
  thumbnail_url?: string | null;
  summary?: string | null;
  genres?: string;
  platforms?: string;
}

export function getAllReleases(filters: ReleaseFilters = {}) {
  const db = getDb();
  const conditions: string[] = [];
  const params: any[] = [];

  if (filters.category) {
    conditions.push('category = ?');
    params.push(filters.category);
  }

  if (filters.genre) {
    // JSON array stored as TEXT — use LIKE for genre matching
    conditions.push("genres LIKE ?");
    params.push(`%"${filters.genre}"%`);
  }

  if (filters.minScore != null) {
    conditions.push('score >= ?');
    params.push(filters.minScore);
  }

  if (filters.search) {
    conditions.push('(title LIKE ? OR summary LIKE ?)');
    params.push(`%${filters.search}%`, `%${filters.search}%`);
  }

  if (filters.dateFrom) {
    conditions.push('release_date >= ?');
    params.push(filters.dateFrom);
  }

  if (filters.dateTo) {
    conditions.push('release_date <= ?');
    params.push(filters.dateTo);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const limit = filters.limit ?? 50;
  const offset = filters.offset ?? 0;

  const sql = `SELECT * FROM releases ${where} ORDER BY release_date DESC LIMIT ? OFFSET ?`;
  params.push(limit, offset);

  return db.prepare(sql).all(...params);
}

export function getReleaseById(id: number) {
  const db = getDb();
  return db.prepare('SELECT * FROM releases WHERE id = ?').get(id);
}

export function upsertRelease(data: ReleaseInput) {
  const db = getDb();
  const sql = `
    INSERT INTO releases (title, category, score, release_date, metacritic_url, thumbnail_url, summary, genres, platforms)
    VALUES (@title, @category, @score, @release_date, @metacritic_url, @thumbnail_url, @summary, @genres, @platforms)
    ON CONFLICT(metacritic_url) DO UPDATE SET
      title = excluded.title,
      category = excluded.category,
      score = excluded.score,
      release_date = excluded.release_date,
      thumbnail_url = excluded.thumbnail_url,
      summary = excluded.summary,
      genres = excluded.genres,
      platforms = excluded.platforms,
      updated_at = datetime('now')
  `;

  return db.prepare(sql).run({
    title: data.title,
    category: data.category,
    score: data.score ?? null,
    release_date: data.release_date ?? null,
    metacritic_url: data.metacritic_url,
    thumbnail_url: data.thumbnail_url ?? null,
    summary: data.summary ?? null,
    genres: data.genres ?? '[]',
    platforms: data.platforms ?? '[]',
  });
}

export function getRadarReleases(genres?: string[], minScore: number = 70, days: number = 30) {
  const db = getDb();
  const conditions: string[] = [
    `release_date >= date('now', '-${days} days')`,
    'score >= ?',
  ];
  const params: any[] = [minScore];

  if (genres && genres.length > 0) {
    const genreConditions = genres.map(() => "genres LIKE ?");
    conditions.push(`(${genreConditions.join(' OR ')})`);
    for (const g of genres) {
      params.push(`%"${g}"%`);
    }
  }

  const sql = `SELECT * FROM releases WHERE ${conditions.join(' AND ')} ORDER BY score DESC, release_date DESC`;
  return db.prepare(sql).all(...params);
}

export function getDistinctGenres(): string[] {
  const db = getDb();
  const rows: any[] = db.prepare('SELECT genres FROM releases').all();
  const genreSet = new Set<string>();

  for (const row of rows) {
    try {
      const parsed: string[] = JSON.parse(row.genres);
      parsed.forEach(g => genreSet.add(g));
    } catch {
      // skip malformed JSON
    }
  }

  return Array.from(genreSet).sort();
}

export function getDistinctCategories(): { category: string; count: number }[] {
  const db = getDb();
  return db.prepare(
    'SELECT category, COUNT(*) as count FROM releases GROUP BY category ORDER BY category'
  ).all() as { category: string; count: number }[];
}
