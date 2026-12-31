import express from 'express';
import { getDb } from '../db.js';
import { sanitizeText } from '../security.js';

const router = express.Router();

const TMDB_GENRES = {
  28: 'Action', 12: 'Aventure', 16: 'Animation', 35: 'Comédie', 80: 'Crime',
  99: 'Documentaire', 18: 'Drame', 10751: 'Famille', 14: 'Fantastique',
  36: 'Histoire', 27: 'Horreur', 10402: 'Musique', 9648: 'Mystère',
  10749: 'Romance', 878: 'Science-fiction', 53: 'Thriller', 10752: 'Guerre',
  10759: 'Action & Aventure', 10765: 'Science-fiction'
};

const ALLOWED_REGIONS = new Set(['FR', 'CG', 'BE', 'CH', 'CA', 'US']);

// In-memory cache (10 min TTL) so TMDB stays snappy and rate-limit safe
const tmdbCache = new Map();
const CACHE_TTL_MS = 10 * 60 * 1000;

function getTmdbKey() {
  return (process.env.TMDB_API_KEY || '').trim();
}

function getCached(key) {
  const entry = tmdbCache.get(key);
  if (entry && entry.expiresAt > Date.now()) return entry.data;
  return null;
}

function setCached(key, data) {
  tmdbCache.set(key, { data, expiresAt: Date.now() + CACHE_TTL_MS });
}

async function tmdbProxy(endpoint, params = {}) {
  const key = getTmdbKey();
  if (!key) return null;

  const isBearer = key.length > 45 || key.startsWith('eyJ');
  const url = new URL(`https://api.themoviedb.org/3${endpoint}`);
  if (!isBearer) url.searchParams.set('api_key', key);
  if (!params.language) url.searchParams.set('language', 'fr-FR');
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, String(v)));

  const cacheKey = url.pathname + url.search;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const headers = { Accept: 'application/json' };
  if (isBearer) headers.Authorization = `Bearer ${key}`;

  const res = await fetch(url.toString(), { headers });
  if (!res.ok) {
    throw new Error(`TMDB HTTP ${res.status}`);
  }
  const data = await res.json();
  setCached(cacheKey, data);
  return data;
}

function mapTmdbItem(raw, idx, badgeMode, db) {
  const mediaType = raw.media_type === 'tv' || raw.first_air_date ? 'tv' : 'movie';
  const local = db.media.find((m) => m.tmdb_id === raw.id);
  const dateStr = raw.release_date || raw.first_air_date || '';
  const year = /^\d{4}/.test(dateStr) ? dateStr.slice(0, 4) : '2026';

  let badge = null;
  if (badgeMode === 'trending') {
    if (idx === 0) badge = { text: 'TOP 1', style: 'red' };
    else if (idx === 2) badge = { text: 'NOUVEAU', style: 'dark' };
  } else if (badgeMode === 'upcoming' && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const p = dateStr.split('-');
    badge = { text: `Sortie ${p[2]}/${p[1]}/${p[0]}`, style: 'dark' };
  } else if (badgeMode === 'top') {
    badge = { text: `★ ${typeof raw.vote_average === 'number' ? raw.vote_average.toFixed(1) : '8.0'}`, style: 'dark' };
  } else if (badgeMode === 'free') {
    badge = { text: 'GRATUIT / PUB', style: 'dark' };
  }

  return {
    id: local ? local.id : `tmdb-${mediaType}-${raw.id}`,
    tmdb_id: raw.id,
    media_type: mediaType,
    title: sanitizeText(raw.title || raw.name || 'Sans titre', 120).toUpperCase(),
    genre: TMDB_GENRES[(raw.genre_ids || [])[0]] || (mediaType === 'tv' ? 'Série' : 'Cinéma'),
    year,
    duration: local ? local.duration : (mediaType === 'tv' ? 'Série TV' : 'Film'),
    rating: typeof raw.vote_average === 'number' ? Number(raw.vote_average.toFixed(1)) : 7.5,
    poster: raw.poster_path ? `https://image.tmdb.org/t/p/w500${raw.poster_path}` : '/assets/au-dela.jpg',
    backdrop: raw.backdrop_path ? `https://image.tmdb.org/t/p/original${raw.backdrop_path}` : '/assets/hero.jpg',
    overview: sanitizeText(raw.overview || 'Synopsis en cours de traduction.', 1200),
    badge,
    is_upcoming: badgeMode === 'upcoming',
    cast: local ? local.cast : [],
    sources: local ? local.sources : []
  };
}

function formatProviders(rawProviders, region) {
  const results = rawProviders?.results || {};
  const regionData = results[region] || results.FR || results.US || null;
  if (!regionData) return { region, link: null, free: [], flatrate: [], rent: [], buy: [] };

  const mapList = (arr) =>
    (Array.isArray(arr) ? arr : []).map((p) => ({
      id: p.provider_id,
      name: sanitizeText(p.provider_name, 50),
      logo: p.logo_path ? `https://image.tmdb.org/t/p/w92${p.logo_path}` : null
    }));

  const freeCombined = [...mapList(regionData.free), ...mapList(regionData.ads)];
  const seenFree = new Set();
  const free = freeCombined.filter((p) => {
    if (seenFree.has(p.id)) return false;
    seenFree.add(p.id);
    return true;
  });

  return {
    region: results[region] ? region : (results.FR ? 'FR' : 'US'),
    link: regionData.link || null,
    free,
    flatrate: mapList(regionData.flatrate),
    rent: mapList(regionData.rent),
    buy: mapList(regionData.buy)
  };
}

router.get('/catalog', async (_req, res) => {
  const db = getDb();
  const localTrending = db.media.filter((m) => !m.is_upcoming);
  const localUpcoming = db.media.filter((m) => m.is_upcoming);

  if (!getTmdbKey()) {
    return res.json({
      trending: localTrending,
      upcoming: localUpcoming,
      topRated: [],
      freeLibrary: localTrending,
      tmdbEnabled: false,
      source: 'local-demo'
    });
  }

  try {
    const [trendData, upData, topData] = await Promise.all([
      tmdbProxy('/trending/all/week'),
      tmdbProxy('/movie/upcoming', { region: 'FR' }),
      tmdbProxy('/movie/top_rated', { region: 'FR' })
    ]);

    const tmdbTrending = (trendData?.results || [])
      .filter((r) => r.media_type === 'movie' || r.media_type === 'tv')
      .slice(0, 14)
      .map((r, i) => mapTmdbItem(r, i, 'trending', db));

    const tmdbUpcoming = (upData?.results || [])
      .slice(0, 14)
      .map((r, i) => mapTmdbItem({ ...r, media_type: 'movie' }, i, 'upcoming', db));

    const tmdbTopRated = (topData?.results || [])
      .slice(0, 14)
      .map((r, i) => mapTmdbItem({ ...r, media_type: 'movie' }, i, 'top', db));

    return res.json({
      trending: tmdbTrending.length ? tmdbTrending : localTrending,
      upcoming: tmdbUpcoming.length ? tmdbUpcoming : localUpcoming,
      topRated: tmdbTopRated,
      freeLibrary: localTrending,
      tmdbEnabled: true,
      source: 'tmdb-live'
    });
  } catch (err) {
    console.warn('[SoFly TMDB fallback]', err.message);
    return res.json({
      trending: localTrending,
      upcoming: localUpcoming,
      topRated: [],
      freeLibrary: localTrending,
      tmdbEnabled: false,
      tmdbError: err.message,
      source: 'local-fallback'
    });
  }
});

// Gratuit & Legal page endpoint (direct local CC/public domain + TMDB free/ads by region)
router.get('/legal-free', async (req, res) => {
  const db = getDb();
  const regionRaw = String(req.query.region || 'FR').toUpperCase();
  const region = ALLOWED_REGIONS.has(regionRaw) ? regionRaw : 'FR';
  const typeRaw = String(req.query.type || 'all').toLowerCase();
  const typeFilter = typeRaw === 'movie' || typeRaw === 'tv' ? typeRaw : 'all';
  const genreFilter = sanitizeText(req.query.genre || '', 40).toLowerCase();

  const matchesFilter = (item) => {
    if (typeFilter !== 'all' && item.media_type !== typeFilter) return false;
    if (genreFilter && genreFilter !== 'tout') {
      return (item.genre || '').toLowerCase().includes(genreFilter);
    }
    return true;
  };

  // All local media with direct playable sources (Creative Commons / Public Domain)
  const localAll = db.media.filter((m) => !m.is_upcoming && Array.isArray(m.sources) && m.sources.length > 0);

  let providersAll = [];
  let effectiveRegion = region;
  let tmdbEnabled = Boolean(getTmdbKey());

  if (tmdbEnabled) {
    try {
      const fetchDiscover = async (reg) => {
        const [moviesData, tvData] = await Promise.all([
          tmdbProxy('/discover/movie', {
            watch_region: reg,
            with_watch_monetization_types: 'free|ads',
            sort_by: 'popularity.desc'
          }),
          tmdbProxy('/discover/tv', {
            watch_region: reg,
            with_watch_monetization_types: 'free|ads',
            sort_by: 'popularity.desc'
          })
        ]);
        const movies = (moviesData?.results || []).slice(0, 12).map((r, i) => mapTmdbItem({ ...r, media_type: 'movie' }, i, 'free', db));
        const tv = (tvData?.results || []).slice(0, 12).map((r, i) => mapTmdbItem({ ...r, media_type: 'tv' }, i, 'free', db));
        return [...movies, ...tv];
      };

      providersAll = await fetchDiscover(region);
      if (!providersAll.length && region !== 'FR') {
        providersAll = await fetchDiscover('FR');
        if (providersAll.length) effectiveRegion = 'FR';
      }
    } catch (err) {
      console.warn('[SoFly legal-free fallback]', err.message);
      tmdbEnabled = false;
    }
  }

  const genreSet = new Set();
  [...localAll, ...providersAll].forEach((item) => {
    if (item.genre) genreSet.add(item.genre);
  });

  const directPlay = localAll.filter(matchesFilter);
  const providersFree = providersAll.filter(matchesFilter);

  return res.json({
    region,
    effectiveRegion,
    tmdbEnabled,
    availableGenres: Array.from(genreSet).sort((a, b) => a.localeCompare(b, 'fr')),
    directPlay,
    providersFree
  });
});

router.get('/media/:id', async (req, res) => {
  const db = getDb();
  const id = sanitizeText(req.params.id, 64);
  const regionRaw = String(req.query.region || 'FR').toUpperCase();
  const region = ALLOWED_REGIONS.has(regionRaw) ? regionRaw : 'FR';

  // 1. Check local DB first
  const localItem = db.media.find((m) => m.id === id);
  if (localItem && !localItem.tmdb_id) {
    return res.json({ item: { ...localItem, providers: null } });
  }

  // 2. Parse TMDB id
  let mediaType = localItem?.media_type || 'movie';
  let tmdbId = localItem?.tmdb_id || null;
  if (!tmdbId) {
    const match = id.match(/^tmdb-(movie|tv)-(\d+)$/);
    if (match) {
      mediaType = match[1];
      tmdbId = Number(match[2]);
    }
  }

  if (!tmdbId || !getTmdbKey()) {
    if (localItem) return res.json({ item: { ...localItem, providers: null } });
    return res.status(404).json({ error: 'Contenu introuvable.' });
  }

  try {
    const details = await tmdbProxy(`/${mediaType}/${tmdbId}`, {
      append_to_response: 'videos,credits,watch/providers'
    });

    let videos = Array.isArray(details?.videos?.results) ? details.videos.results : [];
    if (!videos.length) {
      const enVideos = await tmdbProxy(`/${mediaType}/${tmdbId}/videos`, { language: 'en-US' });
      videos = Array.isArray(enVideos?.results) ? enVideos.results : [];
    }

    const trailer =
      videos.find((v) => v.site === 'YouTube' && v.type === 'Trailer') ||
      videos.find((v) => v.site === 'YouTube');

    const cast = (details?.credits?.cast || [])
      .slice(0, 6)
      .map((c) => sanitizeText(c.name, 60))
      .filter(Boolean);

    let duration = mediaType === 'tv' ? 'Série TV' : 'Film';
    if (mediaType === 'movie' && details.runtime) {
      const h = Math.floor(details.runtime / 60);
      const m = details.runtime % 60;
      duration = h > 0 ? `${h}h ${String(m).padStart(2, '0')}min` : `${m} min`;
    } else if (mediaType === 'tv' && details.number_of_seasons) {
      duration = `${details.number_of_seasons} saison${details.number_of_seasons > 1 ? 's' : ''}`;
    }

    const sources = [...(localItem?.sources || [])];
    if (trailer?.key && !sources.some((s) => s.stream_type === 'youtube' && s.stream_url === trailer.key)) {
      sources.push({
        id: `yt-${tmdbId}-${trailer.key}`,
        episode_num: null,
        label: 'Bande-annonce officielle',
        lang: trailer.iso_639_1 === 'fr' ? 'VF' : 'VOSTFR',
        stream_type: 'youtube',
        stream_url: trailer.key
      });
    }

    const providers = formatProviders(details['watch/providers'], region);

    return res.json({
      item: {
        id: localItem ? localItem.id : `tmdb-${mediaType}-${tmdbId}`,
        tmdb_id: tmdbId,
        media_type: mediaType,
        title: sanitizeText(details.title || details.name || 'Sans titre', 120).toUpperCase(),
        genre: details.genres?.[0]?.name || (mediaType === 'tv' ? 'Série' : 'Cinéma'),
        year: (details.release_date || details.first_air_date || '2026').slice(0, 4),
        duration,
        rating: typeof details.vote_average === 'number' ? Number(details.vote_average.toFixed(1)) : 7.5,
        poster: details.poster_path ? `https://image.tmdb.org/t/p/w500${details.poster_path}` : '/assets/au-dela.jpg',
        backdrop: details.backdrop_path ? `https://image.tmdb.org/t/p/original${details.backdrop_path}` : '/assets/hero.jpg',
        overview: sanitizeText(details.overview || localItem?.overview || 'Synopsis non disponible.', 1500),
        cast,
        sources,
        providers
      }
    });
  } catch (err) {
    if (localItem) return res.json({ item: { ...localItem, providers: null } });
    return res.status(502).json({ error: err.message });
  }
});

router.get('/search', async (req, res) => {
  const q = sanitizeText(req.query.q || '', 60);
  const db = getDb();
  if (!q) return res.json({ results: [] });

  const low = q.toLowerCase();
  const localResults = db.media.filter(
    (m) =>
      m.title.toLowerCase().includes(low) ||
      m.genre.toLowerCase().includes(low) ||
      m.overview.toLowerCase().includes(low)
  );

  if (!getTmdbKey()) {
    return res.json({ results: localResults, source: 'local' });
  }

  try {
    const data = await tmdbProxy('/search/multi', { query: q });
    const tmdbResults = (data?.results || [])
      .filter((r) => r.media_type === 'movie' || r.media_type === 'tv')
      .slice(0, 14)
      .map((r, i) => mapTmdbItem(r, i, 'top', db));

    const seen = new Set(tmdbResults.map((x) => x.id));
    const merged = [...tmdbResults, ...localResults.filter((x) => !seen.has(x.id))];
    return res.json({ results: merged, source: 'tmdb-live' });
  } catch {
    return res.json({ results: localResults, source: 'local-fallback' });
  }
});

router.get('/tmdb/trending', async (_req, res) => {
  try {
    const data = await tmdbProxy('/trending/all/week');
    if (!data) return res.status(503).json({ error: 'TMDB_API_KEY non configurée côté serveur.' });
    const db = getDb();
    const mapped = (data.results || [])
      .filter((r) => r.media_type === 'movie' || r.media_type === 'tv')
      .slice(0, 14)
      .map((r, i) => mapTmdbItem(r, i, 'trending', db));
    return res.json({ results: mapped });
  } catch (err) {
    return res.status(502).json({ error: err.message });
  }
});

export default router;
