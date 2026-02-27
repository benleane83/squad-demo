import { useState, useEffect } from 'react';
import { useProfile } from './useProfile';
import { fetchRadarReleases } from '../api/releases';

const STORAGE_KEY = 'metacritic-tracker-radar-last-viewed';
const RADAR_VIEWED_EVENT = 'radar-viewed';

export function markRadarViewed() {
  localStorage.setItem(STORAGE_KEY, new Date().toISOString());
  window.dispatchEvent(new Event(RADAR_VIEWED_EVENT));
}

export function useRadarBadge() {
  const { profile } = useProfile();
  const [hasNew, setHasNew] = useState(false);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const allGenres = Object.values(profile.genrePreferences).flat();
    fetchRadarReleases({
      genres: allGenres.length ? allGenres.join(',') : undefined,
      minScore: profile.minScore,
      days: 7,
    })
      .then(({ releases }) => {
        setCount(releases.length);
        const lastViewed = localStorage.getItem(STORAGE_KEY);
        if (!lastViewed) {
          setHasNew(releases.length > 0);
        } else {
          setHasNew(releases.some(r => new Date(r.createdAt) > new Date(lastViewed)));
        }
      })
      .catch(() => {
        setHasNew(false);
        setCount(0);
      });
  }, [profile.genrePreferences, profile.minScore]);

  useEffect(() => {
    const handler = () => setHasNew(false);
    window.addEventListener(RADAR_VIEWED_EVENT, handler);
    return () => window.removeEventListener(RADAR_VIEWED_EVENT, handler);
  }, []);

  return { hasNew, count };
}
