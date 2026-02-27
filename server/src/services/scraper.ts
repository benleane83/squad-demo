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
const IMAGE_CDN_BASE = 'https://www.metacritic.com/a/img/catalog';

// Metacritic browse pages require the full path:
//   /browse/{category}/all/all/current-year/new/?page=1
// The short /browse/{category}/ pattern returns no results (empty card grid).
// The "all/all" segments are genre/platform filters, "current-year" scopes to
// this year's releases, and "new" sorts by newest first.
// NOTE: /browse/music/... still redirects to /browse/game/ on Metacritic (music
// browse was removed). We detect cross-category redirects in fetchPage and
// return null so music category returns empty results.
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

// --- NUXT data extraction (primary strategy) ---

/**
 * Recursively search an object for a key, returning the first match.
 * NUXT data structure can vary between deploys, so we locate `finder.items`
 * dynamically rather than hard-coding the path.
 */
function findNestedKey(obj: unknown, targetKey: string): unknown | undefined {
  if (obj === null || obj === undefined || typeof obj !== 'object') return undefined;
  const record = obj as Record<string, unknown>;
  if (targetKey in record) return record[targetKey];
  for (const value of Object.values(record)) {
    const found = findNestedKey(value, targetKey);
    if (found !== undefined) return found;
  }
  return undefined;
}

/**
 * Extract releases from the window.__NUXT__ SSR payload embedded in the HTML.
 * Returns null if extraction fails so the caller can fall back to HTML parsing.
 */
function parseReleasesFromNuxtData(
  html: string,
  category: Category,
): ScrapedRelease[] | null {
  try {
    const $ = cheerio.load(html);

    // Find the <script> tag that sets window.__NUXT__
    let nuxtScript: string | null = null;
    $('script').each((_, el) => {
      const content = $(el).text();
      if (content.includes('window.__NUXT__=')) {
        nuxtScript = content;
        return false; // break
      }
    });

    if (!nuxtScript) {
      console.warn('Scraper: No window.__NUXT__ script found in HTML.');
      return null;
    }

    // The NUXT payload is a self-executing function:
    //   window.__NUXT__=(function(a,b,...){...})(...)
    // Evaluate it by replacing the assignment with a return statement.
    const evalScript = (nuxtScript as string).replace('window.__NUXT__=', 'return ');
    const nuxtData = new Function(evalScript)();

    if (!nuxtData || typeof nuxtData !== 'object') {
      console.warn('Scraper: NUXT data evaluation returned non-object.');
      return null;
    }

    // Locate the items array — lives at finder.items in the NUXT payload
    const finder = findNestedKey(nuxtData, 'finder') as Record<string, unknown> | undefined;
    const items = finder
      ? (finder.items as unknown[])
      : (findNestedKey(nuxtData, 'items') as unknown[] | undefined);

    if (!Array.isArray(items) || items.length === 0) {
      console.warn('Scraper: No items found in NUXT data.');
      return null;
    }

    const releases: ScrapedRelease[] = [];

    for (const raw of items) {
      try {
        const item = raw as Record<string, unknown>;
        const title = item.title as string | undefined;
        if (!title) continue;

        const slug = item.slug as string | undefined;
        const metacriticUrl = slug
          ? `${BASE_URL}/${category}/${slug}/`
          : `${BASE_URL}/${category}/`;

        const criticScore = item.criticScoreSummary as Record<string, unknown> | undefined;
        const rawScore = criticScore?.score;
        const score = typeof rawScore === 'number' ? rawScore : null;

        const releaseDate = typeof item.releaseDate === 'string' ? item.releaseDate : null;

        const image = item.image as Record<string, unknown> | undefined;
        const bucketPath = image?.bucketPath as string | undefined;
        const thumbnailUrl = bucketPath ? `${IMAGE_CDN_BASE}${bucketPath}` : null;

        const summary = typeof item.description === 'string' && item.description
          ? item.description
          : null;

        const genresRaw = item.genres as Array<Record<string, unknown>> | undefined;
        const genres = Array.isArray(genresRaw)
          ? genresRaw.map((g) => g.name as string).filter(Boolean)
          : [];

        const platformsRaw = item.platforms as Array<Record<string, unknown>> | undefined;
        const platforms = Array.isArray(platformsRaw)
          ? platformsRaw.map((p) => p.name as string).filter(Boolean)
          : [];

        releases.push({
          title,
          category,
          score,
          releaseDate,
          metacriticUrl,
          thumbnailUrl,
          summary,
          genres,
          platforms,
        });
      } catch {
        // Skip individual item errors
      }
    }

    return releases.length > 0 ? releases : null;
  } catch (err) {
    console.warn('Scraper: NUXT extraction failed, will fall back to HTML parsing.', err);
    return null;
  }
}

// --- HTML card parsing (fallback) ---

function parseReleasesFromHTMLFallback(
  html: string,
  category: Category,
): ScrapedRelease[] {
  const releases: ScrapedRelease[] = [];
  const $ = cheerio.load(html);

  try {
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

// --- Shared utilities ---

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

  // Primary: extract structured data from NUXT SSR payload
  const nuxtReleases = parseReleasesFromNuxtData(html, category);
  if (nuxtReleases) {
    console.log(`Scraper: Parsed ${nuxtReleases.length} releases for ${category} (NUXT)`);
    return nuxtReleases;
  }

  // Fallback: parse HTML cards with cheerio selectors
  console.log(`Scraper: NUXT extraction failed for ${category}, falling back to HTML parsing`);
  const releases = parseReleasesFromHTMLFallback(html, category);
  console.log(`Scraper: Parsed ${releases.length} releases for ${category} (HTML fallback)`);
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
