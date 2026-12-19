import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { AppProvider, useApp } from './AppContext.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import HowToPlay from './components/HowToPlay.jsx';
import ProfileModal from './components/ProfileModal.jsx';
import PlayPage from './pages/PlayPage.jsx';
import ResultsPage from './pages/ResultsPage.jsx';
import LeaderboardPage from './pages/LeaderboardPage.jsx';
import StatsPage from './pages/StatsPage.jsx';
import { storage } from './services/storage.js';

function Shell() {
  const { modal, setModal } = useApp();
  const { pathname } = useLocation();

  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => {
    if (!storage.get('seenHelp')) { setModal('help'); storage.set('seenHelp', true); }
  }, [setModal]);

  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-16 pt-4 sm:px-6 sm:pt-8">
        <Routes>
          <Route path="/" element={<PlayPage />} />
          <Route path="/results" element={<ResultsPage />} />
          <Route path="/results/:dayKey" element={<ResultsPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/stats" element={<StatsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      {modal === 'help' && <HowToPlay onClose={() => setModal(null)} />}
      {modal === 'profile' && <ProfileModal onClose={() => setModal(null)} />}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
