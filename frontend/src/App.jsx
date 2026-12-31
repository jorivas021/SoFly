import React, { useEffect, useState } from 'react';
import { api } from './api/client.js';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import DetailModal from './components/DetailModal.jsx';
import CatalogPage from './pages/CatalogPage.jsx';
import LegalFreePage from './pages/LegalFreePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import SignupPage from './pages/SignupPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import AdminPage from './pages/AdminPage.jsx';

export default function App() {
  const [view, setView] = useState('catalog');
  const [user, setUser] = useState(null);
  const [trending, setTrending] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [freeLibrary, setFreeLibrary] = useState([]);
  const [tmdbEnabled, setTmdbEnabled] = useState(false);
  const [region, setRegion] = useState('FR');
  const [watchlistIds, setWatchlistIds] = useState([]);
  const [progressMap, setProgressMap] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [prefillEmail, setPrefillEmail] = useState('');
  const [modalState, setModalState] = useState({ item: null, startPlaying: false, loading: false });

  const loadCatalog = async () => {
    const data = await api.getCatalog();
    setTrending(data.trending || []);
    setUpcoming(data.upcoming || []);
    setTopRated(data.topRated || []);
    setFreeLibrary(data.freeLibrary || []);
    setTmdbEnabled(Boolean(data.tmdbEnabled));
  };

  const loadLibrary = async () => {
    try {
      const [wl, prog] = await Promise.all([api.getWatchlist(), api.getProgress()]);
      setWatchlistIds(wl.ids || []);
      setProgressMap(prog.progress || {});
    } catch {
      setWatchlistIds([]);
      setProgressMap({});
    }
  };

  useEffect(() => {
    loadCatalog().catch(() => {});
    api.me()
      .then((res) => {
        setUser(res.user);
        loadLibrary();
      })
      .catch(() => setUser(null));
  }, []);

  // Debounced live search (queries TMDB + local DB via backend)
  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setSearchResults(null);
      setSearching(false);
      return undefined;
    }
    setSearching(true);
    const timer = setTimeout(() => {
      api.search(q)
        .then((res) => setSearchResults(res.results || []))
        .catch(() => setSearchResults(null))
        .finally(() => setSearching(false));
    }, 320);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const openItem = async (item, startPlaying = false, overrideRegion = region) => {
    if (!item) return;
    setModalState({ item, startPlaying, loading: Boolean(item.tmdb_id) });
    try {
      const res = await api.getMedia(item.id, overrideRegion);
      if (res?.item) {
        setModalState((prev) =>
          prev.item && prev.item.id === item.id
            ? { ...prev, item: res.item, loading: false }
            : prev
        );
      } else {
        setModalState((prev) => ({ ...prev, loading: false }));
      }
    } catch {
      setModalState((prev) => ({ ...prev, loading: false }));
    }
  };

  const handleRegionChange = (nextRegion) => {
    setRegion(nextRegion);
    if (modalState.item) {
      openItem(modalState.item, false, nextRegion);
    }
  };

  const handleSurpriseMe = () => {
    const pool = [...trending, ...topRated, ...freeLibrary, ...upcoming];
    const unique = Array.from(new Map(pool.map((i) => [i.id, i])).values());
    if (!unique.length) return;
    const pick = unique[Math.floor(Math.random() * unique.length)];
    openItem(pick, false);
  };

  const handleLogin = async (identifier, password) => {
    const res = await api.login(identifier, password);
    setUser(res.user);
    await loadLibrary();
    setView('profile');
  };

  const handleRegister = async (payload) => {
    const res = await api.register(payload);
    setUser(res.user);
    await loadLibrary();
    setView('profile');
  };

  const handleLogout = async () => {
    await api.logout().catch(() => {});
    setUser(null);
    setWatchlistIds([]);
    setProgressMap({});
    setView('catalog');
  };

  const handleToggleList = async (mediaId) => {
    if (!user) {
      setView('login');
      return;
    }
    const res = await api.toggleWatchlist(mediaId);
    setWatchlistIds(res.ids || []);
  };

  const handleSaveProgress = async (mediaId, payload) => {
    if (!user) return;
    const res = await api.saveProgress(mediaId, payload);
    setProgressMap((prev) => ({ ...prev, [mediaId]: res.entry }));
  };

  const handleUpdateProfile = async (payload) => {
    const res = await api.updateProfile(payload);
    setUser(res.user);
  };

  const allMediaMap = new Map();
  [...trending, ...upcoming, ...topRated, ...freeLibrary].forEach((m) => {
    if (m?.id && !allMediaMap.has(m.id)) allMediaMap.set(m.id, m);
  });
  const allMedia = Array.from(allMediaMap.values());
  const watchlistItems = watchlistIds.map((id) => allMediaMap.get(id)).filter(Boolean);

  return (
    <div className="min-h-screen flex flex-col relative bg-[#09090d] text-zinc-100">
      <div className="ambient-glow" />

      <Navbar
        view={view}
        setView={setView}
        user={user}
        onLogout={handleLogout}
        searchQuery={searchQuery}
        onSearch={setSearchQuery}
        tmdbEnabled={tmdbEnabled}
        region={region}
        onRegionChange={handleRegionChange}
      />

      <main className="flex-1 relative z-10">
        {view === 'login' && (
          <LoginPage onLogin={handleLogin} onGoSignup={() => setView('signup')} />
        )}
        {view === 'signup' && (
          <SignupPage prefillEmail={prefillEmail} onRegister={handleRegister} onGoLogin={() => setView('login')} />
        )}
        {view === 'profile' && user && (
          <ProfilePage
            user={user}
            watchlistItems={watchlistItems}
            onOpenItem={openItem}
            onToggleList={handleToggleList}
            onUpdateProfile={handleUpdateProfile}
            onGoCatalog={() => setView('catalog')}
          />
        )}
        {view === 'admin' && user?.role === 'admin' && (
          <AdminPage allMedia={allMedia} onRefreshCatalog={loadCatalog} />
        )}
        {view === 'legal-free' && (
          <LegalFreePage
            user={user}
            region={region}
            onRegionChange={handleRegionChange}
            watchlistIds={watchlistIds}
            onOpenItem={openItem}
            onToggleList={handleToggleList}
          />
        )}
        {view === 'catalog' && (
          <CatalogPage
            user={user}
            trending={trending}
            upcoming={upcoming}
            topRated={topRated}
            freeLibrary={freeLibrary}
            tmdbEnabled={tmdbEnabled}
            searchQuery={searchQuery}
            searchResults={searchResults}
            searching={searching}
            watchlistIds={watchlistIds}
            progressMap={progressMap}
            onOpenItem={openItem}
            onSurpriseMe={handleSurpriseMe}
            onToggleList={handleToggleList}
            onStartSignup={(email) => {
              setPrefillEmail(email);
              setView('signup');
            }}
          />
        )}
      </main>

      <Footer />

      {modalState.item && (
        <DetailModal
          item={modalState.item}
          loading={modalState.loading}
          region={region}
          onRegionChange={handleRegionChange}
          startPlaying={modalState.startPlaying}
          inList={watchlistIds.includes(modalState.item.id)}
          progress={progressMap[modalState.item.id]}
          onToggleList={handleToggleList}
          onSaveProgress={handleSaveProgress}
          onClose={() => setModalState({ item: null, startPlaying: false, loading: false })}
        />
      )}
    </div>
  );
}
