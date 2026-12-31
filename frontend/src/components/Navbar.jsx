import React, { useState } from 'react';

const REGIONS = [
  { code: 'FR', label: '🇫🇷 FR' },
  { code: 'CG', label: '🇨🇬 CG' },
  { code: 'BE', label: '🇧🇪 BE' },
  { code: 'CH', label: '🇨🇭 CH' },
  { code: 'CA', label: '🇨🇦 CA' },
  { code: 'US', label: '🇺🇸 US' }
];

export default function Navbar({
  view,
  setView,
  user,
  onLogout,
  searchQuery,
  onSearch,
  tmdbEnabled,
  region,
  onRegionChange
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const go = (target) => {
    setView(target);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.06] bg-[#09090d]/90 backdrop-blur-xl">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-5 lg:gap-8 min-w-0">
          <button type="button" onClick={() => go('catalog')} className="flex items-center gap-2.5 shrink-0">
            <div className="flex flex-col items-center leading-none">
              <span className="text-2xl font-black tracking-tighter text-white">SF</span>
              <div className="sf-logo-bar" />
            </div>
            <span className="text-lg font-bold tracking-tight text-white">SoFly</span>
          </button>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium">
            <button
              type="button"
              onClick={() => go('catalog')}
              className={`py-5 border-b-2 transition-colors ${view === 'catalog' ? 'border-purple-500 text-white' : 'border-transparent text-zinc-400 hover:text-white'}`}
            >
              Catalogue
            </button>
            <button
              type="button"
              onClick={() => go('legal-free')}
              className={`py-5 border-b-2 transition-colors whitespace-nowrap ${view === 'legal-free' ? 'border-emerald-400 text-emerald-300' : 'border-transparent text-zinc-400 hover:text-emerald-300'}`}
            >
              Gratuit &amp; Légal
            </button>
            {user && (
              <button
                type="button"
                onClick={() => go('profile')}
                className={`py-5 border-b-2 transition-colors ${view === 'profile' ? 'border-purple-500 text-white' : 'border-transparent text-zinc-400 hover:text-white'}`}
              >
                Mon espace
              </button>
            )}
            {user?.role === 'admin' && (
              <button
                type="button"
                onClick={() => go('admin')}
                className={`py-5 border-b-2 transition-colors ${view === 'admin' ? 'border-purple-500 text-purple-300' : 'border-transparent text-zinc-400 hover:text-purple-300'}`}
              >
                Admin Sources
              </button>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span
            title={tmdbEnabled ? 'Catalogue synchronisé en direct avec TMDB' : 'Ajoutez TMDB_API_KEY dans backend/.env pour activer le catalogue en direct'}
            className={`hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
              tmdbEnabled
                ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                : 'bg-amber-500/15 border-amber-400/35 text-amber-300'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${tmdbEnabled ? 'bg-emerald-400' : 'bg-amber-400'}`} />
            {tmdbEnabled ? 'TMDB Live' : 'Mode Démo'}
          </span>

          {view !== 'login' && view !== 'signup' && (
            <>
              <select
                aria-label="Pays de disponibilité"
                value={region}
                onChange={(e) => onRegionChange(e.target.value)}
                className="hidden lg:block px-2 py-1.5 rounded-lg bg-white/[0.06] border border-white/10 text-xs text-zinc-200 focus:outline-none focus:border-purple-500 cursor-pointer"
              >
                {REGIONS.map((r) => (
                  <option key={r.code} value={r.code} className="bg-[#12121a] text-white">
                    {r.label}
                  </option>
                ))}
              </select>

              <input
                type="search"
                maxLength={60}
                value={searchQuery}
                onChange={(e) => {
                  onSearch(e.target.value);
                  if (view !== 'catalog') setView('catalog');
                }}
                placeholder="Rechercher..."
                className="hidden lg:block w-48 xl:w-56 px-3.5 py-1.5 rounded-lg bg-white/[0.06] border border-white/10 text-sm text-white placeholder-zinc-400 focus:outline-none focus:border-purple-500"
              />
            </>
          )}

          <div className="hidden lg:flex items-center gap-2.5">
            {user ? (
              <>
                <button type="button" onClick={() => go('profile')} className="flex items-center gap-2 pr-2 max-w-[180px]">
                  <img src={user.avatar} alt={user.prenom} className="w-8 h-8 rounded-full object-cover border border-purple-500/50 shrink-0" />
                  <div className="text-left leading-tight min-w-0">
                    <div className="text-xs font-semibold text-white truncate">{user.prenom}</div>
                    <div className="text-[10px] text-purple-300 truncate">@{user.pseudo}</div>
                  </div>
                </button>
                <button type="button" onClick={onLogout} className="px-3.5 py-1.5 rounded-lg border border-white/15 bg-white/[0.03] hover:bg-white/[0.08] text-xs font-medium text-zinc-200">
                  Déconnexion
                </button>
              </>
            ) : (
              <>
                <button type="button" onClick={() => go('login')} className="px-3.5 py-1.5 rounded-lg border border-white/15 bg-white/[0.04] hover:bg-white/[0.09] text-xs font-medium text-white">
                  Se connecter
                </button>
                <button type="button" onClick={() => go('signup')} className="btn-gradient px-4 py-1.5 rounded-lg text-xs font-semibold text-white">
                  Créer un compte
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label="Menu"
            onClick={() => setMenuOpen((o) => !o)}
            className="lg:hidden p-2 rounded-lg bg-white/[0.06] border border-white/12 text-zinc-200"
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="lg:hidden border-t border-white/[0.08] bg-[#0e0e16]/95 backdrop-blur-xl px-4 py-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                tmdbEnabled
                  ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                  : 'bg-amber-500/15 border-amber-400/35 text-amber-300'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${tmdbEnabled ? 'bg-emerald-400' : 'bg-amber-400'}`} />
              {tmdbEnabled ? 'TMDB Live' : 'Mode Démo'}
            </span>

            <select
              aria-label="Pays de disponibilité"
              value={region}
              onChange={(e) => onRegionChange(e.target.value)}
              className="px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/10 text-xs text-zinc-200 focus:outline-none focus:border-purple-500"
            >
              {REGIONS.map((r) => (
                <option key={r.code} value={r.code} className="bg-[#12121a] text-white">
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          {view !== 'login' && view !== 'signup' && (
            <input
              type="search"
              maxLength={60}
              value={searchQuery}
              onChange={(e) => {
                onSearch(e.target.value);
                if (view !== 'catalog') setView('catalog');
              }}
              placeholder="Rechercher un film, une série..."
              className="w-full px-3.5 py-2 rounded-lg bg-white/[0.06] border border-white/10 text-sm text-white placeholder-zinc-400 focus:outline-none focus:border-purple-500"
            />
          )}
          <div className="flex flex-col sm:flex-row gap-2">
            <button type="button" onClick={() => go('catalog')} className="px-3.5 py-2 rounded-lg bg-white/10 text-xs font-medium text-white text-left">Catalogue</button>
            <button type="button" onClick={() => go('legal-free')} className="px-3.5 py-2 rounded-lg bg-emerald-500/15 border border-emerald-400/25 text-xs font-medium text-emerald-200 text-left">Gratuit &amp; Légal</button>
            {user && <button type="button" onClick={() => go('profile')} className="px-3.5 py-2 rounded-lg bg-white/5 text-xs text-zinc-200 text-left">Mon espace</button>}
            {user?.role === 'admin' && <button type="button" onClick={() => go('admin')} className="px-3.5 py-2 rounded-lg bg-purple-600/20 text-xs text-purple-200 text-left">Admin Sources</button>}
          </div>
          <div className="pt-3 border-t border-white/[0.08] flex flex-wrap items-center gap-2.5">
            {user ? (
              <>
                <button type="button" onClick={() => go('profile')} className="flex items-center gap-2 min-w-0">
                  <img src={user.avatar} alt={user.prenom} className="w-8 h-8 rounded-full object-cover border border-purple-500/50" />
                  <span className="text-xs font-semibold text-white truncate">@{user.pseudo}</span>
                </button>
                <button type="button" onClick={() => { setMenuOpen(false); onLogout(); }} className="ml-auto px-3.5 py-1.5 rounded-lg border border-white/15 text-xs text-zinc-200">
                  Déconnexion
                </button>
              </>
            ) : (
              <>
                <button type="button" onClick={() => go('login')} className="flex-1 sm:flex-none px-4 py-2 rounded-lg border border-white/15 text-xs font-medium text-white">Se connecter</button>
                <button type="button" onClick={() => go('signup')} className="flex-1 sm:flex-none btn-gradient px-4 py-2 rounded-lg text-xs font-semibold text-white">Créer un compte</button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
