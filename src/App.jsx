import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { AppProvider, useApp } from './AppContext.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import CornerNav from './components/CornerNav.jsx';
import HowToPlay from './components/HowToPlay.jsx';
import ProfileModal from './components/ProfileModal.jsx';
import HomePage from './pages/HomePage.jsx';
import PlayPage from './pages/PlayPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import HowToPlayPage from './pages/HowToPlayPage.jsx';
import AdSlot from './components/AdSlot.jsx';
import ResultsPage from './pages/ResultsPage.jsx';
import LeaderboardPage from './pages/LeaderboardPage.jsx';
import StatsPage from './pages/StatsPage.jsx';
import { storage } from './services/storage.js';

const IMMERSIVE = ['/', '/play', '/results'];

function Shell() {
  const { modal, setModal } = useApp();
  const { pathname } = useLocation();
  const showRails = pathname !== '/play';

  useEffect(() => { if (!window.location.hash) window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => {
    if (!storage.get('seenHelp')) { setModal('help'); storage.set('seenHelp', true); }
  }, [setModal]);

  const immersive = IMMERSIVE.some((p) => pathname === p || pathname.startsWith(p + '/'));
  const routes = (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/play" element={<PlayPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/how-to-play" element={<HowToPlayPage />} />
      <Route path="/results" element={<ResultsPage />} />
      <Route path="/results/:dayKey" element={<ResultsPage />} />
      <Route path="/leaderboard" element={<LeaderboardPage />} />
      <Route path="/stats" element={<StatsPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );

  return (
    <div className="relative isolate flex min-h-dvh flex-col">
      {immersive ? (
        <>
          <CornerNav />
          {routes}
        </>
      ) : (
        <>
          <Header />
          {showRails && (
            <>
              <div className="pointer-events-auto fixed left-[max(1rem,calc(50%-48rem))] top-24 hidden w-[160px] 2xl:block"><AdSlot variant="rail" /></div>
              <div className="pointer-events-auto fixed right-[max(1rem,calc(50%-48rem))] top-24 hidden w-[160px] 2xl:block"><AdSlot variant="rail" /></div>
            </>
          )}
          <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16 pt-4 sm:px-6 sm:pt-8">{routes}</main>
          <Footer />
        </>
      )}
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
