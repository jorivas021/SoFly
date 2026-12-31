import React, { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import PosterCard from '../components/PosterCard.jsx';

const REGIONS = [
  { code: 'FR', label: '🇫🇷 France' },
  { code: 'CG', label: '🇨🇬 Congo (Brazzaville)' },
  { code: 'BE', label: '🇧🇪 Belgique' },
  { code: 'CH', label: '🇨🇭 Suisse' },
  { code: 'CA', label: '🇨🇦 Canada' },
  { code: 'US', label: '🇺🇸 États-Unis' }
];

const TYPES = [
  { id: 'all', label: 'Tout' },
  { id: 'movie', label: 'Films' },
  { id: 'tv', label: 'Séries' }
];

const SOURCES = [
  { id: 'all', label: 'Toutes les sources' },
  { id: 'direct', label: 'Lecture directe SoFly' },
  { id: 'providers', label: 'Gratuit / Pub (plateformes)' }
];

export default function LegalFreePage({
  user,
  region,
  onRegionChange,
  watchlistIds,
  onOpenItem,
  onToggleList
}) {
  const [typeFilter, setTypeFilter] = useState('all');
  const [genreFilter, setGenreFilter] = useState('Tout');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [data, setData] = useState({
    effectiveRegion: region,
    tmdbEnabled: false,
    availableGenres: [],
    directPlay: [],
    providersFree: []
  });

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    api.getLegalFree({ region, type: typeFilter, genre: genreFilter })
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Impossible de charger les titres gratuits.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [region, typeFilter, genreFilter]);

  const genres = ['Tout', ...(data.availableGenres || [])];
  const showDirect = sourceFilter === 'all' || sourceFilter === 'direct';
  const showProviders = sourceFilter === 'all' || sourceFilter === 'providers';

  const regionLabel = REGIONS.find((r) => r.code === (data.effectiveRegion || region))?.label || region;
  const fellBackToFr = data.tmdbEnabled && data.effectiveRegion && data.effectiveRegion !== region;

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-8 py-10 space-y-8">
      {/* Header Banner */}
      <section className="rounded-2xl glass-panel border border-emerald-400/20 p-6 sm:p-8 bg-gradient-to-br from-emerald-500/10 via-[#12121a] to-purple-500/10">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              100 % Gratuit &amp; Légal
            </span>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
              Films &amp; séries gratuits, sans piratage
            </h1>
            <p className="text-sm text-zinc-300 leading-relaxed">
              Retrouve au même endroit les films complets lisibles directement dans SoFly (Creative Commons &amp; domaine public) ainsi que les titres disponibles gratuitement ou avec publicité sur les plateformes officielles de ton pays.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <div className="px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-center min-w-[120px]">
              <div className="text-2xl font-black text-emerald-300">{data.directPlay.length}</div>
              <div className="text-[11px] text-zinc-400">Lecture directe</div>
            </div>
            <div className="px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-center min-w-[120px]">
              <div className="text-2xl font-black text-purple-300">{data.providersFree.length}</div>
              <div className="text-[11px] text-zinc-400">Gratuit / Pub</div>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="rounded-2xl bg-[#111119]/90 border border-white/[0.08] p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">Pays</span>
            <select
              value={region}
              onChange={(e) => onRegionChange(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#191926] border border-white/12 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-400"
            >
              {REGIONS.map((r) => (
                <option key={r.code} value={r.code}>{r.label}</option>
              ))}
            </select>
          </label>

          <label className="space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">Format</span>
            <div className="grid grid-cols-3 gap-1.5">
              {TYPES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTypeFilter(t.id)}
                  className={`py-2 rounded-xl text-xs font-semibold transition-colors ${
                    typeFilter === t.id
                      ? 'bg-emerald-500/25 border border-emerald-400/50 text-emerald-200'
                      : 'bg-white/[0.04] border border-white/10 text-zinc-300 hover:bg-white/[0.08]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </label>

          <label className="space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">Source</span>
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#191926] border border-white/12 text-xs sm:text-sm text-white focus:outline-none focus:border-purple-500"
            >
              {SOURCES.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
          {genres.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGenreFilter(g)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${
                genreFilter === g
                  ? 'bg-purple-600 text-white'
                  : 'bg-white/[0.05] text-zinc-300 border border-white/[0.08] hover:bg-white/[0.1]'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </section>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/15 border border-rose-400/35 text-xs sm:text-sm text-rose-200">
          {error}
        </div>
      )}

      {fellBackToFr && (
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-xs text-amber-200">
          TMDB n'a encore aucun résultat gratuit/pub référencé pour <strong>{region}</strong> : les disponibilités ci-dessous affichent la sélection <strong>{regionLabel}</strong> en repli.
        </div>
      )}

      {/* Section 1: Direct play in SoFly */}
      {showDirect && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-3">
              <h2 className="text-lg sm:text-xl font-bold text-white">Lecture directe sur SoFly</h2>
              <span className="text-xs text-emerald-300/90">Creative Commons &amp; Domaine public</span>
            </div>
            <span className="text-xs text-zinc-400">{data.directPlay.length} titre(s)</span>
          </div>

          {loading ? (
            <p className="text-sm text-zinc-400">Chargement du catalogue gratuit...</p>
          ) : data.directPlay.length ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {data.directPlay.map((item) => (
                <PosterCard
                  key={item.id}
                  item={item}
                  grid
                  inList={watchlistIds.includes(item.id)}
                  onOpen={(i) => onOpenItem(i, false)}
                  onToggleList={user ? onToggleList : null}
                />
              ))}
            </div>
          ) : (
            <p className="text-sm text-zinc-400">Aucun titre en lecture directe ne correspond à ce filtre.</p>
          )}
        </section>
      )}

      {/* Section 2: Free / Ad-supported on official platforms */}
      {showProviders && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-3">
              <h2 className="text-lg sm:text-xl font-bold text-white">Gratuit / Avec pub ({regionLabel})</h2>
              <span className="text-xs text-zinc-400">Plateformes officielles via TMDB</span>
            </div>
            <span className="text-xs text-zinc-400">{data.providersFree.length} titre(s)</span>
          </div>

          {!data.tmdbEnabled ? (
            <div className="p-5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-xs sm:text-sm text-amber-200 leading-relaxed">
              Ajoute ta clé <strong>TMDB_API_KEY</strong> dans <code className="px-1.5 py-0.5 rounded bg-black/40">backend/.env</code> puis redémarre le serveur pour débloquer la découverte en direct des films et séries gratuits avec pub par pays.
            </div>
          ) : loading ? (
            <p className="text-sm text-zinc-400">Recherche des titres gratuits sur {regionLabel}...</p>
          ) : data.providersFree.length ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {data.providersFree.map((item) => (
                <PosterCard
                  key={item.id}
                  item={item}
                  grid
                  inList={watchlistIds.includes(item.id)}
                  onOpen={(i) => onOpenItem(i, false)}
                  onToggleList={user ? onToggleList : null}
                />
              ))}
            </div>
          ) : (
            <p className="text-sm text-zinc-400">Aucun titre gratuit/pub ne correspond à ce filtre pour {regionLabel}.</p>
          )}
        </section>
      )}
    </div>
  );
}
