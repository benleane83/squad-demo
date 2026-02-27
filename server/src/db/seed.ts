import { initDb } from './index';
import { upsertRelease } from './queries';

const sampleReleases = [
  // Games (5)
  {
    title: 'Elden Ring: Shadow of the Erdtree',
    category: 'game',
    score: 94,
    release_date: '2024-06-21',
    metacritic_url: 'https://www.metacritic.com/game/elden-ring-shadow-of-the-erdtree',
    summary: 'A massive expansion to the award-winning open-world action RPG.',
    genres: '["Action RPG", "Open World"]',
    platforms: '["PC", "PS5", "Xbox Series X"]',
  },
  {
    title: 'Final Fantasy VII Rebirth',
    category: 'game',
    score: 92,
    release_date: '2024-02-29',
    metacritic_url: 'https://www.metacritic.com/game/final-fantasy-vii-rebirth',
    summary: 'The next standalone chapter in the Final Fantasy VII remake project.',
    genres: '["RPG", "Action"]',
    platforms: '["PS5"]',
  },
  {
    title: 'Helldivers 2',
    category: 'game',
    score: 82,
    release_date: '2024-02-08',
    metacritic_url: 'https://www.metacritic.com/game/helldivers-2',
    summary: 'Cooperative third-person shooter set in a satirical sci-fi universe.',
    genres: '["Shooter", "Co-op"]',
    platforms: '["PC", "PS5"]',
  },
  {
    title: 'Dragon Age: The Veilguard',
    category: 'game',
    score: 76,
    release_date: '2024-10-31',
    metacritic_url: 'https://www.metacritic.com/game/dragon-age-the-veilguard',
    summary: 'The latest entry in the epic fantasy RPG series from BioWare.',
    genres: '["RPG", "Action"]',
    platforms: '["PC", "PS5", "Xbox Series X"]',
  },
  {
    title: 'Skull and Bones',
    category: 'game',
    score: 48,
    release_date: '2024-02-16',
    metacritic_url: 'https://www.metacritic.com/game/skull-and-bones',
    summary: 'A multiplayer open-world pirate ship combat game.',
    genres: '["Action", "Open World"]',
    platforms: '["PC", "PS5", "Xbox Series X"]',
  },

  // Movies (5)
  {
    title: 'Dune: Part Two',
    category: 'movie',
    score: 89,
    release_date: '2024-03-01',
    metacritic_url: 'https://www.metacritic.com/movie/dune-part-two',
    summary: 'Paul Atreides unites with the Fremen to seek revenge against those who destroyed his family.',
    genres: '["Sci-Fi", "Adventure"]',
    platforms: '[]',
  },
  {
    title: 'The Brutalist',
    category: 'movie',
    score: 91,
    release_date: '2024-12-20',
    metacritic_url: 'https://www.metacritic.com/movie/the-brutalist',
    summary: 'A visionary architect escapes postwar Europe for America, rebuilding his legacy.',
    genres: '["Drama"]',
    platforms: '[]',
  },
  {
    title: 'Anora',
    category: 'movie',
    score: 88,
    release_date: '2024-10-18',
    metacritic_url: 'https://www.metacritic.com/movie/anora',
    summary: 'A young sex worker from Brooklyn marries the son of a Russian oligarch.',
    genres: '["Drama", "Comedy"]',
    platforms: '[]',
  },
  {
    title: 'Civil War',
    category: 'movie',
    score: 75,
    release_date: '2024-04-12',
    metacritic_url: 'https://www.metacritic.com/movie/civil-war-2024',
    summary: 'A team of journalists travel across a dystopian future America during a civil war.',
    genres: '["Action", "Drama"]',
    platforms: '[]',
  },
  {
    title: 'Madame Web',
    category: 'movie',
    score: 41,
    release_date: '2024-02-14',
    metacritic_url: 'https://www.metacritic.com/movie/madame-web',
    summary: 'A paramedic discovers she has clairvoyant powers while being hunted by a mysterious figure.',
    genres: '["Action", "Superhero"]',
    platforms: '[]',
  },

  // TV (5)
  {
    title: 'Shogun',
    category: 'tv',
    score: 90,
    release_date: '2024-02-27',
    metacritic_url: 'https://www.metacritic.com/tv/shogun-2024',
    summary: 'An epic saga of war, passion, and power set in 1600s Japan.',
    genres: '["Drama", "Historical"]',
    platforms: '[]',
  },
  {
    title: 'The Bear: Season 3',
    category: 'tv',
    score: 78,
    release_date: '2024-06-27',
    metacritic_url: 'https://www.metacritic.com/tv/the-bear-season-3',
    summary: 'Carmy and his crew push to elevate their fine dining restaurant.',
    genres: '["Drama", "Comedy"]',
    platforms: '[]',
  },
  {
    title: 'Fallout',
    category: 'tv',
    score: 73,
    release_date: '2024-04-10',
    metacritic_url: 'https://www.metacritic.com/tv/fallout',
    summary: 'In a post-apocalyptic Los Angeles, inhabitants of luxury fallout shelters must return to the surface.',
    genres: '["Sci-Fi", "Drama"]',
    platforms: '[]',
  },
  {
    title: 'The Penguin',
    category: 'tv',
    score: 80,
    release_date: '2024-09-19',
    metacritic_url: 'https://www.metacritic.com/tv/the-penguin',
    summary: 'Oz Cobb rises through the Gotham underworld in this crime drama.',
    genres: '["Crime", "Drama"]',
    platforms: '[]',
  },
  {
    title: 'The Acolyte',
    category: 'tv',
    score: 52,
    release_date: '2024-06-04',
    metacritic_url: 'https://www.metacritic.com/tv/the-acolyte',
    summary: 'A former Padawan reunites with her Jedi Master to investigate a series of crimes.',
    genres: '["Sci-Fi", "Action"]',
    platforms: '[]',
  },

  // Music (5)
  {
    title: 'Brat — Charli XCX',
    category: 'music',
    score: 95,
    release_date: '2024-06-07',
    metacritic_url: 'https://www.metacritic.com/music/brat/charli-xcx',
    summary: 'Charli XCX delivers a bold, brash, and exhilarating pop album.',
    genres: '["Pop", "Electronic"]',
    platforms: '[]',
  },
  {
    title: 'GNX — Kendrick Lamar',
    category: 'music',
    score: 82,
    release_date: '2024-11-22',
    metacritic_url: 'https://www.metacritic.com/music/gnx/kendrick-lamar',
    summary: 'Kendrick continues to push hip-hop boundaries with introspective lyrics.',
    genres: '["Hip-Hop", "Rap"]',
    platforms: '[]',
  },
  {
    title: 'Hit Me Hard and Soft — Billie Eilish',
    category: 'music',
    score: 85,
    release_date: '2024-05-17',
    metacritic_url: 'https://www.metacritic.com/music/hit-me-hard-and-soft/billie-eilish',
    summary: 'A genre-defying album blending pop, electronic, and alternative influences.',
    genres: '["Pop", "Alternative"]',
    platforms: '[]',
  },
  {
    title: 'Cowboy Carter — Beyoncé',
    category: 'music',
    score: 91,
    release_date: '2024-03-29',
    metacritic_url: 'https://www.metacritic.com/music/cowboy-carter/beyonce',
    summary: 'Beyoncé explores country and Americana sounds with her signature style.',
    genres: '["Country", "Pop"]',
    platforms: '[]',
  },
  {
    title: 'The Tortured Poets Department — Taylor Swift',
    category: 'music',
    score: 62,
    release_date: '2024-04-19',
    metacritic_url: 'https://www.metacritic.com/music/the-tortured-poets-department/taylor-swift',
    summary: 'A sprawling double album of introspective pop songwriting.',
    genres: '["Pop", "Indie"]',
    platforms: '[]',
  },
];

function seed() {
  initDb();

  console.log('Seeding database with sample releases...');

  for (const release of sampleReleases) {
    upsertRelease(release);
  }

  console.log(`Seeded ${sampleReleases.length} releases.`);
}

seed();
