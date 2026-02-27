import type { Release, Category } from '@metacritic-tracker/shared';

export interface ReleasesParams {
  category?: Category;
  genre?: string;
  minScore?: number;
  search?: string;
  sort?: string;
  order?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

export interface ReleasesResponse {
  releases: Release[];
  total: number;
}

function qs(params: Record<string, string | number | undefined>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') sp.set(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : '';
}

export async function fetchReleases(params: ReleasesParams = {}): Promise<ReleasesResponse> {
  const res = await fetch(`/api/releases${qs(params as Record<string, string | number | undefined>)}`);
  if (!res.ok) throw new Error(`Failed to fetch releases: ${res.status}`);
  return res.json();
}

export async function fetchRelease(id: number): Promise<Release> {
  const res = await fetch(`/api/releases/${id}`);
  if (!res.ok) throw new Error(`Failed to fetch release: ${res.status}`);
  const data = await res.json();
  return data.release;
}

export interface RadarParams {
  genres?: string;
  minScore?: number;
  days?: number;
  category?: Category;
}

export async function fetchRadarReleases(params: RadarParams = {}): Promise<ReleasesResponse> {
  const res = await fetch(`/api/releases/radar${qs(params as Record<string, string | number | undefined>)}`);
  if (!res.ok) throw new Error(`Failed to fetch radar releases: ${res.status}`);
  return res.json();
}

export async function fetchGenres(): Promise<string[]> {
  const res = await fetch('/api/genres');
  if (!res.ok) throw new Error(`Failed to fetch genres: ${res.status}`);
  const data = await res.json();
  return data.genres;
}

export async function fetchCategories(): Promise<Record<string, number>> {
  const res = await fetch('/api/categories');
  if (!res.ok) throw new Error(`Failed to fetch categories: ${res.status}`);
  const data = await res.json();
  return data.categories ?? {};
}

export async function triggerScrape(category?: Category): Promise<{ message: string }> {
  const res = await fetch('/api/scrape', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(category ? { category } : {}),
  });
  if (!res.ok) throw new Error(`Failed to trigger scrape: ${res.status}`);
  return res.json();
}
