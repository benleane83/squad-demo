export type Category = 'game' | 'movie' | 'tv' | 'music';

export type ReactionStatus = 'interested' | 'watched' | 'not_interested' | null;

export interface Release {
  id: number;
  title: string;
  category: Category;
  score: number | null;
  releaseDate: string;
  metacriticUrl: string;
  thumbnailUrl: string | null;
  summary: string;
  genres: string[];
  platforms: string[];
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  streamingServices: string[];
  genrePreferences: Record<Category, string[]>;
  minScore: number;
}

export interface UserReaction {
  releaseId: number;
  status: ReactionStatus;
  updatedAt: string;
}
