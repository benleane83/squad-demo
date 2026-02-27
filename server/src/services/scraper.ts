import * as cheerio from 'cheerio';
import type { Category } from '@metacritic-tracker/shared';

export interface ScrapedRelease {
  title: string;
  category: Category;
  score: number | null;
  releaseDate: string | null;
  metacriticUrl: string;
  thumbnailUrl: string | null;
  summary: string | null;
  genres: string[];
  platforms: string[];
}

const BASE_URL = 'https://www.metacritic.com';

// Metacritic browse pages require the full path:
//   /browse/{category}/all/all/current-year/new/?page=1
// The short /browse/{category}/ pattern returns no results (empty card grid).
// The "all/all" segments are genre/platform filters, "current-year" scopes to
// this year's releases, and "new" sorts by newest first.
// NOTE: /browse/music/... still redirects to /browse/game/ on Metacritic (music
// browse was removed). We detect cross-category redirects in fetchPage and
// return null so music relies on seed data.
const CATEGORY_PATHS: Record<Category, string> = {
  game: '/browse/game/all/all/current-year/new/?page=1',
  movie: '/browse/movie/all/all/current-year/new/?page=1',
  tv: '/browse/tv/all/all/current-year/new/?page=1',
  music: '/browse/music/all/all/current-year/new/?page=1',
};

const USER_AGENT =
  'MetacriticTracker/1.0 (personal dashboard; +https://github.com/metacritic-tracker)';

const RATE_LIMIT_MS = 2000;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchPage(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'text/html,application/xhtml+xml',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });

    if (!response.ok) {
      console.warn(`Scraper: HTTP ${response.status} for ${url}`);
      return null;
    }

    // Detect cross-category redirects (e.g. /browse/music/ → /browse/game/).
    // If the final URL no longer matches the requested category path, the page
    // content would belong to the wrong category so we bail out.
    const finalUrl = response.url;
    if (finalUrl && finalUrl !== url) {
      const reqPath = new URL(url).pathname;
      const finalPath = new URL(finalUrl).pathname;
      if (reqPath !== finalPath) {
        console.warn(
          `Scraper: Redirect detected ${url} → ${finalUrl}. Skipping to avoid category mismatch.`,
        );
        return null;
      }
    }

    return await response.text();
  } catch (err) {
    console.error(`Scraper: Failed to fetch ${url}:`, err);
    return null;
  }
}

function parseReleasesFromHTML(
  html: string,
  category: Category,
): ScrapedRelease[] {
  const releases: ScrapedRelease[] = [];
  const $ = cheerio.load(html);

  try {
    // Metacritic uses card-based layouts for browse pages.
    // Try multiple selectors to be resilient to structure changes.
    const cardSelectors = [
      '.c-finderProductCard',
      '[data-testid="product-card"]',
      '.c-productListings .c-productListings_listItem',
      '.browse-list-item',
    ];

    let cards: ReturnType<typeof $> | null = null;
    for (const sel of cardSelectors) {
      const found = $(sel);
      if (found.length > 0) {
        cards = found;
        break;
      }
    }

    if (!cards || cards.length === 0) {
      console.warn(
        `Scraper: No release cards found for ${category}. HTML structure may have changed.`,
      );
      return [];
    }

    cards.each((_, el) => {
      try {
        const card = $(el);

        const title =
          card.find('h3, .c-finderProductCard_title, [data-title]').first().text().trim() ||
          card.find('a').first().attr('title')?.trim();

        if (!title) return;

        const linkEl = card.find('a[href*="/"]').first();
        const href = linkEl.attr('href') || '';
        const metacriticUrl = href.startsWith('http')
          ? href
          : `${BASE_URL}${href}`;

        const scoreText =
          card
            .find(
              '.c-siteReviewScore span, .c-finderProductCard_score, [data-v-score]',
            )
            .first()
            .text()
            .trim() || null;
        const score = scoreText ? parseInt(scoreText, 10) : null;

        const dateText = card
          .find('.c-finderProductCard_meta span, .release-date, time')
          .first()
          .text()
          .trim();
        const releaseDate = dateText ? normalizeDate(dateText) : null;

        const thumbnailUrl =
          card.find('img').first().attr('src') ||
          card.find('img').first().attr('data-src') ||
          null;

        const summary =
          card.find('.c-finderProductCard_description, .summary').first().text().trim() ||
          null;

        releases.push({
          title,
          category,
          score: score != null && !isNaN(score) ? score : null,
          releaseDate,
          metacriticUrl,
          thumbnailUrl,
          summary,
          genres: [],
          platforms: [],
        });
      } catch {
        // Skip individual card parse errors
      }
    });
  } catch (err) {
    console.error(`Scraper: Error parsing HTML for ${category}:`, err);
  }

  return releases;
}

function normalizeDate(raw: string): string | null {
  try {
    const d = new Date(raw);
    if (isNaN(d.getTime())) return null;
    return d.toISOString().split('T')[0]!;
  } catch {
    return null;
  }
}

export async function scrapeCategory(
  category: Category,
): Promise<ScrapedRelease[]> {
  const path = CATEGORY_PATHS[category];
  const url = `${BASE_URL}${path}`;

  console.log(`Scraper: Fetching ${category} releases from ${url}`);
  await delay(RATE_LIMIT_MS);

  const html = await fetchPage(url);
  if (!html) {
    console.warn(
      `Scraper: Could not fetch page for ${category}. Returning empty results.`,
    );
    return [];
  }

  const releases = parseReleasesFromHTML(html, category);
  console.log(`Scraper: Parsed ${releases.length} releases for ${category}`);
  return releases;
}

export async function scrapeAllCategories(): Promise<
  Record<Category, ScrapedRelease[]>
> {
  const categories: Category[] = ['game', 'movie', 'tv', 'music'];
  const results = {} as Record<Category, ScrapedRelease[]>;

  for (const cat of categories) {
    results[cat] = await scrapeCategory(cat);
  }

  return results;
}
