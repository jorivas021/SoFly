import React, { useState } from 'react';
import VideoPlayer from './VideoPlayer.jsx';

const REGIONS = [
  { code: 'FR', label: 'France' },
  { code: 'CG', label: 'Congo (Brazzaville)' },
  { code: 'BE', label: 'Belgique' },
  { code: 'CH', label: 'Suisse' },
  { code: 'CA', label: 'Canada' },
  { code: 'US', label: 'États-Unis' }
];

function ProviderGroup({ title, list, badgeClass }) {
  if (!list || !list.length) return null;
  return (
    <div className="space-y-1.5">
      <div className={`text-[11px] font-semibold uppercase tracking-wider ${badgeClass}`}>{title}</div>
      <div className="flex flex-wrap gap-2">
        {list.map((p) => (
          <div
            key={p.id}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white/[0.05] border border-white/10"
          >
            {p.logo && (
              <img src={p.logo} alt={p.name} className="w-5 h-5 rounded object-cover" />
            )}
            <span className="text-xs text-zinc-200 font-medium">{p.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DetailModal({
  item,
  loading,
  region,
  onRegionChange,
  inList,
  progress,
  onToggleList,
  onSaveProgress,
  onClose,
  startPlaying
}) {
  const [playing, setPlaying] = useState(Boolean(startPlaying));
  const [selectedEp, setSelectedEp] = useState(progress?.episode_num || 1);

  if (!item) return null;
  const sources = Array.isArray(item.sources) ? item.sources : [];
  const hasFullVideo = sources.some((s) => s.stream_type !== 'youtube');
  const hasSources = sources.length > 0;
  const providers = item.providers;
  const hasAnyProvider =
    providers &&
    (providers.free?.length || providers.flatrate?.length || providers.rent?.length || providers.buy?.length);

  const episodes = [];
  if (item.media_type === 'tv') {
    const map = new Map();
    sources.forEach((s) => {
      if (s.episode_num && !map.has(s.episode_num)) {
        map.set(s.episode_num, {
          num: s.episode_num,
          title: s.episode_title || `Épisode ${s.episode_num}`,
          duration: s.episode_duration || '—',
          summary: s.episode_summary || ''
        });
      }
    });
    episodes.push(...Array.from(map.values()).sort((a, b) => a.num - b.num));
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl glass-panel shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-black/70 hover:bg-black border border-white/15 text-white flex items-center justify-center"
        >
          ✕
        </button>

        {playing ? (
          <VideoPlayer
            item={item}
            initialEpisode={selectedEp}
            savedPosition={progress?.position_seconds || 0}
            onSaveProgress={onSaveProgress}
            onClose={() => setPlaying(false)}
          />
        ) : (
          <div className="relative h-64 sm:h-80 w-full overflow-hidden">
            <img src={item.backdrop || item.poster} alt={item.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#12121a] via-[#12121a]/45 to-transparent" />
            <div className="absolute bottom-5 left-6 right-6">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full bg-purple-500/25 border border-purple-400/40 text-[11px] font-semibold text-purple-200">{item.genre}</span>
                <span className="text-xs text-zinc-300">{item.media_type === 'tv' ? 'Série' : 'Film'} · {item.year} · {item.duration}</span>
                <span className="text-xs font-bold text-amber-400">★ {item.rating}/10</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">{item.title}</h2>
            </div>
          </div>
        )}

        <div className="p-6 space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            {hasSources && (
              <button
                type="button"
                onClick={() => setPlaying(true)}
                className="btn-gradient px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white"
              >
                ▶ {hasFullVideo
                  ? (progress?.position_seconds > 10 ? 'Reprendre la lecture' : 'Regarder le film complet')
                  : 'Voir la bande-annonce officielle'}
              </button>
            )}
            <button
              type="button"
              onClick={() => onToggleList(item.id)}
              className="px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs sm:text-sm font-medium text-white"
            >
              {inList ? '✓ Dans Ma liste à voir' : '+ Ajouter à Ma liste'}
            </button>
            {loading && <span className="text-xs text-zinc-400">Chargement des détails et plateformes...</span>}
          </div>

          <p className="text-sm text-zinc-300 leading-relaxed">{item.overview}</p>

          {item.cast?.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-zinc-400 font-medium">Distribution :</span>
              {item.cast.map((c) => (
                <span key={c} className="px-2.5 py-1 rounded-lg bg-white/[0.05] border border-white/[0.08] text-zinc-200">{c}</span>
              ))}
            </div>
          )}

          {item.tmdb_id && (
            <div className="pt-4 border-t border-white/[0.08] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-white">Où regarder légalement</h3>
                <select
                  aria-label="Choisir le pays"
                  value={region}
                  onChange={(e) => onRegionChange(e.target.value)}
                  className="px-2.5 py-1 rounded-lg bg-[#161622] border border-white/15 text-xs text-zinc-200 focus:outline-none focus:border-purple-500"
                >
                  {REGIONS.map((r) => (
                    <option key={r.code} value={r.code}>{r.label}</option>
                  ))}
                </select>
              </div>

              {hasAnyProvider ? (
                <div className="space-y-3 p-4 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                  <ProviderGroup title="Gratuit / Avec publicité" list={providers.free} badgeClass="text-emerald-300" />
                  <ProviderGroup title="Inclus en abonnement" list={providers.flatrate} badgeClass="text-purple-300" />
                  <ProviderGroup title="Location" list={providers.rent} badgeClass="text-sky-300" />
                  <ProviderGroup title="Achat" list={providers.buy} badgeClass="text-amber-300" />
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.06] text-[11px] text-zinc-400">
                    <span>Disponibilité affichée pour : <strong className="text-zinc-200">{providers.region}</strong> (données JustWatch via TMDB)</span>
                    {providers.link && (
                      <a
                        href={providers.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-purple-300 hover:text-purple-200 underline underline-offset-2"
                      >
                        Voir les liens officiels ↗
                      </a>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-zinc-400">
                  {loading
                    ? 'Recherche des plateformes légales...'
                    : `Aucune plateforme officielle répertoriée pour ${region} actuellement.`}
                </p>
              )}
            </div>
          )}

          {episodes.length > 0 && (
            <div className="pt-4 border-t border-white/[0.08] space-y-2.5">
              <h3 className="text-sm font-bold text-white">Épisodes disponibles</h3>
              {episodes.map((ep) => (
                <div key={ep.num} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white">Épisode {ep.num} · {ep.title} <span className="text-zinc-400 font-normal">({ep.duration})</span></div>
                    <p className="text-[11px] text-zinc-400 truncate mt-0.5">{ep.summary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setSelectedEp(ep.num); setPlaying(true); }}
                    className="px-3 py-1.5 rounded-lg bg-purple-600/30 hover:bg-purple-600 text-xs font-semibold text-white shrink-0"
                  >
                    ▶ Lire
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
