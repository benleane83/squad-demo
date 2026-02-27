import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Category, Release } from '@metacritic-tracker/shared';
import { fetchReleases, fetchGenres, fetchCategories } from '../api/releases';
import ReleaseCard from '../components/ReleaseCard';
import { useReactions } from '../hooks/useReactions';

const CATEGORY_TABS: { key: Category | 'all'; label: string; icon: string }[] = [
  { key: 'all', label: 'All', icon: '🌐' },
  { key: 'game', label: 'Games', icon: '🎮' },
  { key: 'movie', label: 'Movies', icon: '🎬' },
  { key: 'tv', label: 'TV', icon: '📺' },
  { key: 'music', label: 'Music', icon: '🎵' },
];

const SORT_OPTIONS = [
  { value: 'score-desc', label: 'Score ↓' },
  { value: 'score-asc', label: 'Score ↑' },
  { value: 'releaseDate-desc', label: 'Date ↓' },
  { value: 'releaseDate-asc', label: 'Date ↑' },
  { value: 'title-asc', label: 'Title A-Z' },
];

const PAGE_SIZE = 24;

function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-lg bg-gray-800 shadow-lg overflow-hidden">
      <div className="aspect-video w-full bg-gray-700" />
      <div className="p-4 space-y-3">
        <div className="flex gap-2">
          <div className="h-5 w-16 rounded-full bg-gray-700" />
          <div className="h-5 w-10 rounded-full bg-gray-700" />
        </div>
        <div className="h-4 w-3/4 rounded bg-gray-700" />
        <div className="h-3 w-1/3 rounded bg-gray-700" />
        <div className="flex gap-1">
          <div className="h-4 w-12 rounded bg-gray-700" />
          <div className="h-4 w-12 rounded bg-gray-700" />
        </div>
      </div>
    </div>
  );
}

export default function BrowsePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { reactions } = useReactions();

  // State
  const [releases, setReleases] = useState<Release[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [genres, setGenres] = useState<string[]>([]);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});

  // Filters from URL
  const activeCategory = searchParams.get('category') || 'all';
  const searchQuery = searchParams.get('search') || '';
  const sortValue = searchParams.get('sort') || 'score-desc';
  const minScore = Number(searchParams.get('minScore') || '0');
  const selectedGenres = searchParams.get('genres')?.split(',').filter(Boolean) || [];
  const reactionFilter = searchParams.get('reaction') || '';

  // Genre dropdown open state
  const [genreDropdownOpen, setGenreDropdownOpen] = useState(false);
  const genreRef = useRef<HTMLDivElement>(null);

  // Debounced search
  const [searchInput, setSearchInput] = useState(searchQuery);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    debounceRef.current = setTimeout(() => {
      const next = new URLSearchParams(searchParams);
      if (searchInput) next.set('search', searchInput);
      else next.delete('search');
      next.delete('offset');
      setSearchParams(next, { replace: true });
    }, 300);
    return () => clearTimeout(debounceRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  // Close genre dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (genreRef.current && !genreRef.current.contains(e.target as Node)) {
        setGenreDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Load genres + categories once
  useEffect(() => {
    fetchGenres().then(setGenres).catch(() => {});
    fetchCategories().then(setCategoryCounts).catch(() => {});
  }, []);

  // Fetch releases
  const loadReleases = useCallback(async (append = false) => {
    const [sortField, sortOrder] = sortValue.split('-');
    const offset = append ? releases.length : 0;
    if (!append) setLoading(true);
    else setLoadingMore(true);
    try {
      const params: Record<string, string | number | undefined> = {
        sort: sortField,
        order: sortOrder,
        limit: PAGE_SIZE,
        offset,
      };
      if (activeCategory && activeCategory !== 'all') params.category = activeCategory;
      if (searchQuery) params.search = searchQuery;
      if (minScore > 0) params.minScore = minScore;
      if (selectedGenres.length) params.genre = selectedGenres.join(',');

      const data = await fetchReleases(params);
      setReleases(prev => append ? [...prev, ...data.releases] : data.releases);
      setTotal(data.total);
    } catch {
      // Silently handle errors for now
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCategory, searchQuery, sortValue, minScore, selectedGenres.join(',')]);

  useEffect(() => {
    loadReleases(false);
  }, [loadReleases]);

  // Filter by reaction client-side
  const filteredReleases = releases.filter(r => {
    if (!reactionFilter) return true;
    const reaction = reactions[r.id];
    if (reactionFilter === 'interested') return reaction?.status === 'interested';
    if (reactionFilter === 'watched') return reaction?.status === 'watched';
    if (reactionFilter === 'hide_not_interested') return reaction?.status !== 'not_interested';
    return true;
  });

  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value && value !== 'all' && value !== '0') next.set(key, value);
    else next.delete(key);
    next.delete('offset');
    setSearchParams(next, { replace: true });
  };

  const toggleGenre = (genre: string) => {
    const current = new Set(selectedGenres);
    if (current.has(genre)) current.delete(genre);
    else current.add(genre);
    setFilter('genres', [...current].join(','));
  };

  const hasMore = releases.length < total;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-100">Browse Releases</h1>

      {/* Category tabs */}
      <div className="flex flex-wrap gap-2">
        {CATEGORY_TABS.map(tab => {
          const count = tab.key === 'all'
            ? Object.values(categoryCounts).reduce((a, b) => a + b, 0)
            : categoryCounts[tab.key] ?? 0;
          const isActive = activeCategory === (tab.key === 'all' ? 'all' : tab.key);
          return (
            <button
              key={tab.key}
              onClick={() => setFilter('category', tab.key === 'all' ? '' : tab.key)}
              className={`
                flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors
                ${isActive
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-200'}
              `}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
              <span className={`ml-1 rounded-full px-1.5 text-xs ${isActive ? 'bg-indigo-500' : 'bg-gray-700'}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-end gap-4">
        {/* Search */}
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs text-gray-400 mb-1">Search</label>
          <input
            type="text"
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            placeholder="Search releases..."
            className="w-full rounded-md bg-gray-800 border border-gray-700 px-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        {/* Genre multi-select */}
        <div className="relative min-w-[160px]" ref={genreRef}>
          <label className="block text-xs text-gray-400 mb-1">Genres</label>
          <button
            onClick={() => setGenreDropdownOpen(o => !o)}
            className="w-full rounded-md bg-gray-800 border border-gray-700 px-3 py-2 text-sm text-left text-gray-300 focus:border-indigo-500 focus:outline-none"
          >
            {selectedGenres.length ? `${selectedGenres.length} selected` : 'All genres'}
            <span className="float-right">▾</span>
          </button>
          {genreDropdownOpen && (
            <div className="absolute z-20 mt-1 max-h-60 w-full overflow-y-auto rounded-md bg-gray-800 border border-gray-700 shadow-xl">
              {genres.map(g => (
                <label
                  key={g}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-300 hover:bg-gray-700 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedGenres.includes(g)}
                    onChange={() => toggleGenre(g)}
                    className="rounded border-gray-600 bg-gray-700 text-indigo-500 focus:ring-indigo-500"
                  />
                  {g}
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Min score */}
        <div className="min-w-[140px]">
          <label className="block text-xs text-gray-400 mb-1">Min Score: {minScore || 'Any'}</label>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={minScore}
            onChange={e => setFilter('minScore', e.target.value)}
            className="w-full accent-indigo-500"
          />
        </div>

        {/* Sort */}
        <div className="min-w-[140px]">
          <label className="block text-xs text-gray-400 mb-1">Sort</label>
          <select
            value={sortValue}
            onChange={e => setFilter('sort', e.target.value)}
            className="w-full rounded-md bg-gray-800 border border-gray-700 px-3 py-2 text-sm text-gray-300 focus:border-indigo-500 focus:outline-none"
          >
            {SORT_OPTIONS.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        {/* Reaction filter */}
        <div className="min-w-[180px]">
          <label className="block text-xs text-gray-400 mb-1">Reaction Filter</label>
          <select
            value={reactionFilter}
            onChange={e => setFilter('reaction', e.target.value)}
            className="w-full rounded-md bg-gray-800 border border-gray-700 px-3 py-2 text-sm text-gray-300 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">No filter</option>
            <option value="interested">👀 Interested only</option>
            <option value="watched">✅ Watched only</option>
            <option value="hide_not_interested">🚫 Hide Not Interested</option>
          </select>
        </div>
      </div>

      {/* Release grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : filteredReleases.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-4xl mb-4">🔍</p>
          <p className="text-lg font-medium text-gray-300">No releases found</p>
          <p className="text-sm text-gray-500 mt-1">Try adjusting your filters or search query</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredReleases.map(r => (
              <ReleaseCard key={r.id} release={r} />
            ))}
          </div>

          {/* Load more */}
          {hasMore && (
            <div className="flex justify-center pt-4">
              <button
                onClick={() => loadReleases(true)}
                disabled={loadingMore}
                className="rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50 transition-colors"
              >
                {loadingMore ? 'Loading...' : 'Load More'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
