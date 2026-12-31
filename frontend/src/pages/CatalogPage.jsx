import React, { useState } from 'react';
import PosterCard from '../components/PosterCard.jsx';
import { validateEmail } from '../utils/validators.js';

export default function CatalogPage({
  user,
  trending,
  upcoming,
  topRated = [],
  freeLibrary = [],
  tmdbEnabled,
  searchQuery,
  searchResults,
  searching,
  watchlistIds,
  progressMap,
  onOpenItem,
  onSurpriseMe,
  onToggleList,
  onStartSignup
}) {
  const [genre, setGenre] = useState('Tout');
  const [heroEmail, setHeroEmail] = useState('');
  const [heroError, setHeroError] = useState('');

  const featured = trending[0] || freeLibrary[0] || upcoming[0];
  const allItems = [...trending, ...upcoming, ...topRated, ...freeLibrary];
  const uniqueMap = new Map();
  allItems.forEach((item) => {
    if (item?.id && !uniqueMap.has(item.id)) uniqueMap.set(item.id, item);
  });
  const uniqueAll = Array.from(uniqueMap.values());

  const genres = ['Tout', 'Films', 'Séries', 'Science-fiction', 'Thriller', 'Drame', 'Action', 'Mystère', 'Aventure', 'Animation', 'Comédie'];

  const filterList = (list) => {
    let out = list;
    if (genre === 'Films') out = out.filter((i) => i.media_type === 'movie');
    else if (genre === 'Séries') out = out.filter((i) => i.media_type === 'tv');
    else if (genre !== 'Tout') out = out.filter((i) => (i.genre || '').toLowerCase().includes(genre.toLowerCase()));
    return out;
  };

  const continueItems = Object.keys(progressMap || {})
    .map((id) => uniqueMap.get(id))
    .filter(Boolean);

  const localFallbackSearch = () => {
    const q = searchQuery.toLowerCase();
    return uniqueAll.filter(
      (i) =>
        (i.title || '').toLowerCase().includes(q) ||
        (i.genre || '').toLowerCase().includes(q) ||
        (i.overview || '').toLowerCase().includes(q)
    );
  };

  const displayedSearch = searchResults !== null ? searchResults : localFallbackSearch();

  const handleHeroSubmit = (e) => {
    e.preventDefault();
    const res = validateEmail(heroEmail);
    if (!res.ok) {
      setHeroError(res.error);
      return;
    }
    setHeroError('');
    onStartSignup(res.value);
  };

  return (
    <div>
      {!searchQuery && featured && (
        <section className="relative w-full overflow-hidden border-b border-white/[0.06]">
          <div className="absolute inset-0">
            <img src={featured.backdrop || '/assets/hero.jpg'} alt={featured.title} className="w-full h-full object-cover opacity-75" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#09090d] via-[#09090d]/85 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#09090d] via-transparent to-[#09090d]/50" />
          </div>

          <div className="relative max-w-[1380px] mx-auto px-4 sm:px-8 py-14 sm:py-20 lg:py-24 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-xl">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-purple-300/85">
                  {tmdbEnabled ? 'TENDANCES EN DIRECT · TMDB' : 'LE GRAND ÉCRAN. PARTOUT AVEC VOUS.'}
                </p>
              </div>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-[1.08] mb-4">
                {user ? featured.title : 'Le cinéma et vos séries, en toute légalité.'}
              </h1>
              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed mb-7 line-clamp-3">
                {user
                  ? featured.overview
                  : 'Catalogue TMDB en direct, bandes-annonces officielles, plateformes légales par pays et films complets Creative Commons.'}
              </p>

              {user ? (
                <div className="flex flex-wrap gap-3">
                  <button type="button" onClick={() => onOpenItem(featured, true)} className="btn-gradient px-6 py-3 rounded-xl text-sm font-semibold text-white">
                    ▶ {featured.sources?.length ? 'Regarder' : 'Bande-annonce'}
                  </button>
                  <button type="button" onClick={() => onToggleList(featured.id)} className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-sm font-semibold text-white">
                    {watchlistIds.includes(featured.id) ? '✓ Dans ma liste' : '+ Ma liste'}
                  </button>
                  <button type="button" onClick={onSurpriseMe} className="px-5 py-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.14] border border-purple-400/35 text-sm font-semibold text-purple-200">
                    🎲 Surprends-moi
                  </button>
                </div>
              ) : (
                <>
                  <form onSubmit={handleHeroSubmit} noValidate className="flex flex-col sm:flex-row gap-2.5 max-w-md">
                    <input
                      type="email"
                      maxLength={100}
                      value={heroEmail}
                      onChange={(e) => { setHeroEmail(e.target.value); setHeroError(''); }}
                      placeholder="Votre adresse e-mail"
                      className="flex-1 px-4 py-3 rounded-xl bg-[#12121a]/90 border border-white/15 text-sm text-white placeholder-zinc-400 focus:outline-none focus:border-purple-500"
                    />
                    <button type="submit" className="btn-gradient px-6 py-3 rounded-xl text-sm font-semibold text-white shrink-0">
                      Commencer
                    </button>
                  </form>
                  {heroError && <p className="mt-2 text-xs text-rose-400 font-medium">{heroError}</p>}
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <p className="text-xs text-zinc-400">Sans engagement. 100 % légal.</p>
                    <button type="button" onClick={onSurpriseMe} className="text-xs font-semibold text-purple-300 hover:text-purple-200 underline underline-offset-4">
                      🎲 Surprends-moi
                    </button>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => onOpenItem(featured, false)}
              className="self-start lg:self-end text-left rounded-xl bg-[#111119]/80 hover:bg-[#181825]/95 backdrop-blur-md border border-white/12 px-5 py-3.5 max-w-xs"
            >
              <div className="text-[10px] font-bold tracking-[0.16em] uppercase text-zinc-400 mb-1">
                {tmdbEnabled ? 'À LA UNE CETTE SEMAINE' : 'UNE CRÉATION SOFLY'}
              </div>
              <div className="text-base font-extrabold uppercase text-white">{featured.title}</div>
              <div className="text-xs text-zinc-400 mt-0.5">{featured.genre} · ★ {featured.rating}/10</div>
            </button>
          </div>
        </section>
      )}

      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 py-8 space-y-10">
        {searchQuery ? (
          <section>
            <div className="flex items-baseline gap-3 mb-4">
              <h2 className="text-xl font-bold text-white safe-wrap">Résultats pour « {searchQuery} »</h2>
              {searching && <span className="text-xs text-purple-300">Recherche en direct...</span>}
            </div>
            {displayedSearch.length ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {displayedSearch.map((item) => (
                  <PosterCard key={item.id} item={item} grid inList={watchlistIds.includes(item.id)} onOpen={(i) => onOpenItem(i, false)} onToggleList={user ? onToggleList : null} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-zinc-400">{searching ? 'Interrogation de TMDB...' : 'Aucun titre trouvé.'}</p>
            )}
          </section>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {genres.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGenre(g)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${
                      genre === g ? 'bg-purple-600 text-white' : 'bg-white/[0.05] text-zinc-300 border border-white/[0.08] hover:bg-white/[0.1]'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={onSurpriseMe}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-purple-600/20 hover:bg-purple-600/35 border border-purple-400/30 text-xs font-semibold text-purple-200 whitespace-nowrap shrink-0"
              >
                🎲 Surprends-moi
              </button>
            </div>

            {user && continueItems.length > 0 && (
              <section>
                <h2 className="text-lg sm:text-xl font-bold text-white mb-4">Reprendre la lecture</h2>
                <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
                  {continueItems.map((item) => (
                    <PosterCard key={item.id} item={item} inList={watchlistIds.includes(item.id)} onOpen={(i) => onOpenItem(i, true)} onToggleList={onToggleList} />
                  ))}
                </div>
              </section>
            )}

            <section>
              <div className="flex items-baseline gap-3 mb-4">
                <h2 className="text-lg sm:text-xl font-bold text-white">Tendances actuelles</h2>
                <span className="text-xs text-zinc-400">
                  {tmdbEnabled ? 'Mis à jour en direct via TMDB' : 'Lecture complète · Sources multiples'}
                </span>
              </div>
              <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
                {filterList(trending).map((item) => (
                  <PosterCard key={item.id} item={item} inList={watchlistIds.includes(item.id)} onOpen={(i) => onOpenItem(i, false)} onToggleList={user ? onToggleList : null} />
                ))}
              </div>
            </section>

            {tmdbEnabled && topRated.length > 0 && (
              <section>
                <div className="flex items-baseline gap-3 mb-4">
                  <h2 className="text-lg sm:text-xl font-bold text-white">Les mieux notés</h2>
                  <span className="text-xs text-zinc-400">Classiques & incontournables</span>
                </div>
                <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
                  {filterList(topRated).map((item) => (
                    <PosterCard key={item.id} item={item} inList={watchlistIds.includes(item.id)} onOpen={(i) => onOpenItem(i, false)} onToggleList={user ? onToggleList : null} />
                  ))}
                </div>
              </section>
            )}

            <section>
              <div className="flex items-baseline gap-3 mb-4">
                <h2 className="text-lg sm:text-xl font-bold text-white">Prochainement sur SoFly</h2>
                <span className="text-xs text-zinc-400">De nouvelles histoires à l'horizon.</span>
              </div>
              <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
                {filterList(upcoming).map((item) => (
                  <PosterCard key={item.id} item={item} inList={watchlistIds.includes(item.id)} onOpen={(i) => onOpenItem(i, false)} onToggleList={user ? onToggleList : null} />
                ))}
              </div>
            </section>

            {tmdbEnabled && freeLibrary.length > 0 && (
              <section>
                <div className="flex items-baseline gap-3 mb-4">
                  <h2 className="text-lg sm:text-xl font-bold text-white">Sélection gratuite (Creative Commons)</h2>
                  <span className="text-xs text-zinc-400">Films complets lisibles directement dans SoFly</span>
                </div>
                <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
                  {filterList(freeLibrary).map((item) => (
                    <PosterCard key={item.id} item={item} inList={watchlistIds.includes(item.id)} onOpen={(i) => onOpenItem(i, false)} onToggleList={user ? onToggleList : null} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
