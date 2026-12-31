// ============================================================================
// SoFly — Import automatique de films complets libres de droits
// Source : API publique et gratuite d'Internet Archive (sans clé API)
// DB     : Supabase/PostgreSQL si DATABASE_URL est défini dans .env, sinon JSON local
// Usage  : npm run import:archive
//          npm run import:archive -- --limit=24
//          npm run import:archive -- --recent --limit=15
// ============================================================================

import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initDb, getDb, saveDb, closeDb } from '../db.js';
import { sanitizeText } from '../security.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Charge backend/.env en priorité, puis la racine ../.env
dotenv.config({ path: path.resolve(__dirname, '..', '..', '.env') });
dotenv.config({ path: path.resolve(__dirname, '..', '..', '..', '.env') });

const DEFAULT_LIMIT = 20;

const GENRE_MAP = [
  { match: /sci-?fi|science fiction|space|alien/i, label: 'Science-fiction' },
  { match: /horror|zombie|vampire|monster|terror/i, label: 'Horreur' },
  { match: /noir|thriller|suspense|mystery|detective|crime/i, label: 'Thriller' },
  { match: /comedy|humor|slapstick|chaplin|keaton/i, label: 'Comédie' },
  { match: /adventure|action|western|cowboy/i, label: 'Aventure' },
  { match: /documentary|doc|history/i, label: 'Documentaire' },
  { match: /animation|cartoon/i, label: 'Animation' },
  { match: /romance|love|drama/i, label: 'Drame' }
];

function detectGenre(subject = '', description = '', title = '') {
  const hay = `${Array.isArray(subject) ? subject.join(' ') : subject} ${description} ${title}`;
  for (const g of GENRE_MAP) {
    if (g.match.test(hay)) return g.label;
  }
  return 'Drame';
}

function formatDuration(raw) {
  if (!raw) return 'Film complet';
  if (typeof raw === 'string' && raw.includes(':')) {
    const parts = raw.split(':').map((p) => parseInt(p, 10));
    if (parts.length === 3 && !parts.some(Number.isNaN)) {
      return parts[0] > 0 ? `${parts[0]}h ${String(parts[1]).padStart(2, '0')}min` : `${parts[1]} min`;
    }
    if (parts.length === 2 && !parts.some(Number.isNaN)) {
      return `${parts[0]} min`;
    }
  }
  const secs = Number(raw);
  if (!Number.isNaN(secs) && secs > 60) {
    const mins = Math.round(secs / 60);
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h > 0 ? `${h}h ${String(m).padStart(2, '0')}min` : `${m} min`;
  }
  return 'Film complet';
}

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'SoFly-Catalog-Importer/2.3' }
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} pour ${url}`);
  return res.json();
}

function parseLimit() {
  const arg = process.argv.find((a) => a.startsWith('--limit='));
  if (!arg) return DEFAULT_LIMIT;
  const n = parseInt(arg.split('=')[1], 10);
  if (Number.isNaN(n) || n < 1) return DEFAULT_LIMIT;
  return Math.min(n, 60);
}

const isRecent = process.argv.includes('--recent');

async function main() {
  const dbStatus = await initDb();
  console.log(
    `Base cible : ${dbStatus.mode === 'postgres' ? '✅ Supabase / PostgreSQL (DATABASE_URL)' : '📁 JSON local (backend/data/sofly-db.json)'}`
  );

  const limit = parseLimit();
  const query = isRecent
    ? 'mediatype:movies AND format:"MPEG4" AND licenseurl:*creativecommons* AND year:[2000 TO 2026]'
    : 'collection:feature_films AND mediatype:movies AND format:"MPEG4"';

  console.log(
    isRecent
      ? `⏳ Recherche de ${limit} films récents Creative Commons (2000+) sur Internet Archive...`
      : `⏳ Recherche de ${limit} films complets du domaine public sur Internet Archive...`
  );

  const params = new URLSearchParams({
    q: query,
    rows: String(limit * 2),
    page: '1',
    output: 'json',
    'sort[]': 'downloads desc'
  });
  ['identifier', 'title', 'year', 'description', 'subject', 'downloads'].forEach((f) => {
    params.append('fl[]', f);
  });

  const searchData = await fetchJson(`https://archive.org/advancedsearch.php?${params.toString()}`);
  const docs = searchData?.response?.docs || [];
  if (!docs.length) {
    console.log('Aucun résultat retourné par Internet Archive.');
    await closeDb();
    return;
  }

  const db = getDb();
  let added = 0;
  let skipped = 0;

  for (const doc of docs) {
    if (added >= limit) break;
    const identifier = sanitizeText(doc.identifier || '', 120);
    if (!identifier) continue;

    const id = `ia-${identifier}`;
    if (db.media.some((m) => m.id === id)) {
      skipped++;
      continue;
    }

    try {
      const meta = await fetchJson(`https://archive.org/metadata/${encodeURIComponent(identifier)}`);
      const files = Array.isArray(meta?.files) ? meta.files : [];

      const mp4 = files.find(
        (f) =>
          typeof f.name === 'string' &&
          f.name.toLowerCase().endsWith('.mp4') &&
          f.name.toLowerCase().includes('.ia.mp4')
      ) || files.find((f) => typeof f.name === 'string' && f.name.toLowerCase().endsWith('.mp4'));

      if (!mp4) continue;

      const streamUrl = `https://archive.org/download/${encodeURIComponent(identifier)}/${mp4.name
        .split('/')
        .map(encodeURIComponent)
        .join('/')}`;

      const poster = `https://archive.org/services/img/${encodeURIComponent(identifier)}`;
      const rawTitle = Array.isArray(doc.title) ? doc.title[0] : doc.title || identifier;
      const rawDesc = Array.isArray(doc.description) ? doc.description[0] : doc.description || '';
      const cleanDesc = sanitizeText(String(rawDesc).replace(/<[^>]+>/g, ' '), 900) ||
        (isRecent
          ? 'Film indépendant récent sous licence Creative Commons (Internet Archive).'
          : 'Film classique complet issu du domaine public (Internet Archive).');

      const yearMatch = String(doc.year || meta?.metadata?.year || '').match(/\d{4}/);
      const year = yearMatch ? yearMatch[0] : (isRecent ? '2000+' : 'Classique');

      const item = {
        id,
        tmdb_id: null,
        media_type: 'movie',
        title: sanitizeText(String(rawTitle), 100).toUpperCase(),
        genre: detectGenre(doc.subject, cleanDesc, rawTitle),
        year,
        duration: formatDuration(mp4.length || meta?.metadata?.runtime),
        rating: 8.0,
        poster,
        backdrop: poster,
        overview: cleanDesc,
        youtube_key: null,
        badge: { text: isRecent ? 'CREATIVE COMMONS' : 'DOMAINE PUBLIC', style: 'dark' },
        is_upcoming: false,
        cast: [],
        sources: [
          {
            id: `src-${id}-mp4`,
            episode_num: null,
            label: 'Internet Archive · MP4',
            lang: 'VO',
            stream_type: 'mp4',
            stream_url: streamUrl
          }
        ]
      };

      db.media.push(item);
      added++;
      console.log(`  ✓ [${added}/${limit}] ${item.title} (${item.genre}, ${item.year})`);
    } catch (err) {
      console.warn(`  ! Ignoré (${identifier}) : ${err.message}`);
    }
  }

  saveDb();
  await closeDb();
  console.log(`\n✅ Import terminé : ${added} film(s) ajouté(s), ${skipped} déjà présent(s).`);
  console.log(
    dbStatus.mode === 'postgres'
      ? '   Rafraîchis simplement ton site SoFly en ligne pour voir les nouveaux films !'
      : '   Relancez ou rafraîchissez SoFly en local pour les voir dans le catalogue.'
  );
}

main().catch(async (err) => {
  console.error('❌ Échec de l’import Internet Archive :', err.message);
  await closeDb().catch(() => {});
  process.exit(1);
});
