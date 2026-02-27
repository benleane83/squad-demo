import type { Category } from '@metacritic-tracker/shared';
import { scrapeCategory as fetchCategory, scrapeAllCategories } from './scraper.js';
import { upsertRelease } from '../db/queries.js';

function toDbRelease(r: {
  title: string;
  category: Category;
  score: number | null;
  releaseDate: string | null;
  metacriticUrl: string;
  thumbnailUrl: string | null;
  summary: string | null;
  genres: string[];
  platforms: string[];
}) {
  return {
    title: r.title,
    category: r.category,
    score: r.score,
    release_date: r.releaseDate,
    metacritic_url: r.metacriticUrl,
    thumbnail_url: r.thumbnailUrl,
    summary: r.summary,
    genres: JSON.stringify(r.genres),
    platforms: JSON.stringify(r.platforms),
  };
}

export async function scrapeAll(): Promise<number> {
  console.log('ScrapeOrchestrator: Starting full scrape of all categories');
  const results = await scrapeAllCategories();
  let total = 0;

  for (const [category, releases] of Object.entries(results)) {
    for (const release of releases) {
      upsertRelease(toDbRelease(release));
    }
    console.log(`Scraped ${releases.length} new releases for ${category}`);
    total += releases.length;
  }

  console.log(`ScrapeOrchestrator: Finished. Total releases upserted: ${total}`);
  return total;
}

export async function scrapeCategory(category: Category): Promise<number> {
  console.log(`ScrapeOrchestrator: Scraping category "${category}"`);
  const releases = await fetchCategory(category);

  for (const release of releases) {
    upsertRelease(toDbRelease(release));
  }

  console.log(`Scraped ${releases.length} new releases for ${category}`);
  return releases.length;
}
