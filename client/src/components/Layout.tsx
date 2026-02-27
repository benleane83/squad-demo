import { useState, useCallback, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { useRadarBadge } from '../hooks/useRadarBadge';
import { triggerScrape } from '../api/releases';

const links = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/browse', label: 'Browse' },
  { to: '/radar', label: 'Release Radar' },
  { to: '/profile', label: 'Profile' },
];

function linkClass({ isActive }: { isActive: boolean }) {
  return isActive
    ? 'text-indigo-400 font-semibold'
    : 'text-gray-400 hover:text-white transition-colors';
}

export default function Layout({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { hasNew } = useRadarBadge();
  const [refreshing, setRefreshing] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  const handleRefresh = useCallback(async () => {
    if (refreshing) return;
    setRefreshing(true);
    try {
      const data = await triggerScrape();
      setNotification(data.message || 'Data refreshed!');
    } catch {
      setNotification('Refresh failed — please try again.');
    } finally {
      setRefreshing(false);
      setTimeout(() => setNotification(null), 4000);
    }
  }, [refreshing]);

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <nav className="border-b border-gray-800 bg-gray-950">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <NavLink to="/" className="text-xl font-bold tracking-tight">
            🎬 Metacritic Tracker
          </NavLink>

          {/* Desktop links */}
          <div className="hidden gap-6 sm:flex items-center">
            {links.map(l => (
              <NavLink key={l.to} to={l.to} end={l.to === '/'} className={linkClass}>
                {l.label}
                {l.to === '/radar' && hasNew && (
                  <span className="ml-1.5 inline-block h-2 w-2 rounded-full bg-indigo-400" />
                )}
              </NavLink>
            ))}
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="ml-2 rounded p-1.5 text-gray-400 hover:text-white transition-colors disabled:opacity-50"
              aria-label="Refresh data"
              title="Refresh data from Metacritic"
            >
              <svg className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h5M20 20v-5h-5M4 9a8 8 0 0114.32-3.2M20 15a8 8 0 01-14.32 3.2" />
              </svg>
            </button>
          </div>

          {/* Mobile hamburger */}
          <button
            className="sm:hidden rounded p-1 text-gray-400 hover:text-white focus:outline-none"
            onClick={() => setMenuOpen(o => !o)}
            aria-label="Toggle menu"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="border-t border-gray-800 sm:hidden">
            {links.map(l => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                className={({ isActive }) =>
                  `block px-6 py-3 ${isActive ? 'bg-gray-800 text-indigo-400 font-semibold' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`
                }
                onClick={() => setMenuOpen(false)}
              >
                {l.label}
                {l.to === '/radar' && hasNew && (
                  <span className="ml-1.5 inline-block h-2 w-2 rounded-full bg-indigo-400" />
                )}
              </NavLink>
            ))}
          </div>
        )}
      </nav>

      {/* Notification banner */}
      {notification && (
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mt-3 rounded-lg bg-indigo-600/20 border border-indigo-500/30 px-4 py-2 text-sm text-indigo-300 text-center">
            {notification}
          </div>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">{children}</main>
    </div>
  );
}
