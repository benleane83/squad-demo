import { createContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { UserProfile, Category } from '@metacritic-tracker/shared';

const STORAGE_KEY = 'metacritic-tracker-profile';

const defaultProfile: UserProfile = {
  streamingServices: [],
  genrePreferences: { game: [], movie: [], tv: [], music: [] },
  minScore: 70,
};

function loadProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...defaultProfile, ...JSON.parse(raw) };
  } catch { /* ignore corrupt data */ }
  return defaultProfile;
}

export interface ProfileContextValue {
  profile: UserProfile;
  updateProfile: (p: UserProfile) => void;
  updateStreamingServices: (services: string[]) => void;
  updateGenrePreferences: (category: Category, genres: string[]) => void;
  updateMinScore: (score: number) => void;
}

export const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<UserProfile>(loadProfile);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  }, [profile]);

  const updateProfile = useCallback((p: UserProfile) => setProfile(p), []);

  const updateStreamingServices = useCallback(
    (services: string[]) => setProfile(prev => ({ ...prev, streamingServices: services })),
    [],
  );

  const updateGenrePreferences = useCallback(
    (category: Category, genres: string[]) =>
      setProfile(prev => ({
        ...prev,
        genrePreferences: { ...prev.genrePreferences, [category]: genres },
      })),
    [],
  );

  const updateMinScore = useCallback(
    (score: number) => setProfile(prev => ({ ...prev, minScore: score })),
    [],
  );

  return (
    <ProfileContext.Provider
      value={{ profile, updateProfile, updateStreamingServices, updateGenrePreferences, updateMinScore }}
    >
      {children}
    </ProfileContext.Provider>
  );
}
