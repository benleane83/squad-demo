import { Routes, Route, Navigate } from 'react-router-dom';
import { ProfileProvider } from './context/ProfileContext';
import ErrorBoundary from './components/ErrorBoundary';
import Layout from './components/Layout';
import ProfilePage from './pages/ProfilePage';
import BrowsePage from './pages/BrowsePage';
import ReleasePage from './pages/ReleasePage';
import RadarPage from './pages/RadarPage';
import DashboardPage from './pages/DashboardPage';

function App() {
  return (
    <ProfileProvider>
      <Layout>
        <ErrorBoundary>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/browse" element={<BrowsePage />} />
            <Route path="/release/:id" element={<ReleasePage />} />
            <Route path="/radar" element={<RadarPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Routes>
        </ErrorBoundary>
      </Layout>
    </ProfileProvider>
  );
}

export default App;
