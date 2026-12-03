// Clé TMDB v3 gratuite (usage pédagogique). Obtenez la vôtre sur https://www.themoviedb.org/settings/api
const TMDB_API_KEY = '9c88d4a02fe8e97ee0f188cba40f5423';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMG_BASE = 'https://image.tmdb.org/t/p/w500';
const TMDB_TIMEOUT_MS = 6000;
const CAROUSEL_VISIBLE = 7;   // cartes visibles dans le carrousel
const CAROUSEL_MAX = 14;      // cartes max révélées par « Tout voir »

// Catalogue de secours fidèle à la maquette SoFly (garantit un affichage parfait même hors-ligne)
const FALLBACK_TRENDING = [
  { id: 101, title: 'NUIT BLANCHE', genre: 'Thriller · Film', badge: 'TOP 1', badgeType: 'top', poster: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=500&q=80' },
  { id: 102, title: 'AU-DELÀ', genre: 'Science-fiction · Film', badge: null, poster: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=500&q=80' },
  { id: 103, title: 'LES JOURS DORÉS', genre: 'Drame · Série', badge: 'NOUVEAU', badgeType: 'new', poster: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=500&q=80' },
  { id: 104, title: 'DERNIER VIRAGE', genre: 'Action · Film', badge: null, poster: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=500&q=80' },
  { id: 105, title: 'LES OUBLIÉS', genre: 'Mystère · Série', badge: null, poster: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=500&q=80' },
  { id: 106, title: 'ÉCUME', genre: 'Aventure · Film', badge: null, poster: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=500&q=80' },
  { id: 107, title: 'DYNASTIE', genre: 'Drame · Série', badge: null, poster: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=500&q=80' }
];

const FALLBACK_UPCOMING = [
  { id: 201, title: 'HORIZON ROUGE', genre: 'Science-fiction · Film', releaseDate: '15/12/2026', poster: 'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&w=500&q=80' },
  { id: 202, title: 'LA TRAVERSÉE', genre: 'Drame · Film', releaseDate: '18/12/2026', poster: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=500&q=80' },
  { id: 203, title: 'MINUIT ZÉRO', genre: 'Thriller · Série', releaseDate: '23/12/2026', poster: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=500&q=80' },
  { id: 204, title: 'SOUS LA GLACE', genre: 'Suspense · Film', releaseDate: '28/12/2026', poster: 'https://images.unsplash.com/photo-1483664852095-d6cc6870702d?auto=format&fit=crop&w=500&q=80' },
  { id: 205, title: 'ÉCLIPSE', genre: 'Fantastique · Série', releaseDate: '05/01/2027', poster: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=500&q=80' },
  { id: 206, title: 'FRÉQUENCE LIBRE', genre: 'Musique · Film', releaseDate: '12/01/2027', poster: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=500&q=80' },
  { id: 207, title: 'LE DERNIER ÉTÉ', genre: 'Comédie dramatique · Film', releaseDate: '20/01/2027', poster: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=500&q=80' }
];

function formatFrenchDate(isoDate) {
  if (!isoDate) return 'Date à confirmer';
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

async function fetchJson(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TMDB_TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`Erreur TMDB ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchTMDBMovies() {
  const fallback = { trending: FALLBACK_TRENDING, upcoming: FALLBACK_UPCOMING, live: false };
  if (!TMDB_API_KEY) return fallback;

  try {
    const d = new Date();
    const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    const [trendingData, upcomingData] = await Promise.all([
      fetchJson(`${TMDB_BASE_URL}/trending/movie/week?api_key=${TMDB_API_KEY}&language=fr-FR`),
      fetchJson(`${TMDB_BASE_URL}/discover/movie?api_key=${TMDB_API_KEY}&language=fr-FR&include_adult=false&primary_release_date.gte=${today}&sort_by=popularity.desc`)
    ]);

    if (!Array.isArray(trendingData.results) || !Array.isArray(upcomingData.results)) {
      throw new Error('Réponse TMDB inattendue');
    }

    const trending = trendingData.results
      .filter((item) => item.poster_path)
      .slice(0, CAROUSEL_MAX)
      .map((item, idx) => ({
        id: item.id,
        title: item.title,
        genre: item.vote_average ? `Film · Note ${item.vote_average.toFixed(1)}/10` : 'Film',
        badge: idx === 0 ? 'TOP 1' : null,
        badgeType: 'top',
        poster: `${TMDB_IMG_BASE}${item.poster_path}`
      }));

    const upcoming = upcomingData.results
      .filter((item) => item.poster_path && item.release_date)
      .slice(0, CAROUSEL_MAX)
      .sort((a, b) => a.release_date.localeCompare(b.release_date))
      .map((item) => ({
        id: item.id,
        title: item.title,
        genre: 'Film · Prochainement',
        releaseDate: formatFrenchDate(item.release_date),
        poster: `${TMDB_IMG_BASE}${item.poster_path}`
      }));

    if (!trending.length || !upcoming.length) throw new Error('Catalogue TMDB vide');
    return { trending, upcoming, live: true };
  } catch (error) {
    console.warn('Utilisation du catalogue local SoFly :', error.message);
    return fallback;
  }
}

/* ---------- Ma liste (utilisateur connecté) ---------- */
function isInWatchlist(user, movie) {
  return Array.isArray(user.watchlist) && user.watchlist.some((m) => String(m.id) === String(movie.id));
}

function toggleWatchlist(user, movie) {
  if (!Array.isArray(user.watchlist)) user.watchlist = [];
  if (isInWatchlist(user, movie)) {
    user.watchlist = user.watchlist.filter((m) => String(m.id) !== String(movie.id));
  } else {
    user.watchlist.push({ id: movie.id, title: movie.title, meta: movie.genre, poster: movie.poster });
  }
  updateUser(user);
}

/* ---------- Cartes ---------- */
function createMovieCard(movie, isUpcoming, user, index) {
  const card = createEl('article', 'movie-card');
  if (index >= CAROUSEL_VISIBLE) card.classList.add('is-extra');

  const box = createEl('div', 'poster-box');

  if (isUpcoming && movie.releaseDate) {
    box.append(createEl('span', 'badge-tag badge-release', `Sortie le ${movie.releaseDate}`));
  } else if (movie.badge) {
    box.append(createEl('span', `badge-tag ${movie.badgeType === 'top' ? 'badge-top' : 'badge-new'}`, movie.badge));
  }

  const img = document.createElement('img');
  img.src = movie.poster;
  img.alt = movie.title;
  img.loading = 'lazy';
  box.append(img, createEl('h3', 'poster-title-overlay', movie.title));
  card.append(box, createEl('p', 'movie-meta', movie.genre));

  if (user) {
    // Connecté : bouton « Ma liste »
    const btn = createEl('button', 'add-btn');
    btn.type = 'button';
    const refresh = () => {
      const inList = isInWatchlist(user, movie);
      btn.textContent = inList ? '✓ Dans ma liste' : '+ Ma liste';
      btn.setAttribute('aria-pressed', String(inList));
      btn.setAttribute('aria-label', `${inList ? 'Retirer' : 'Ajouter'} ${movie.title} ${inList ? 'de' : 'à'} ma liste`);
    };
    btn.addEventListener('click', () => {
      toggleWatchlist(user, movie);
      refresh();
    });
    refresh();
    box.append(btn);
  } else {
    // Visiteur : la carte mène à l'inscription (accessible au clavier)
    card.tabIndex = 0;
    card.setAttribute('role', 'link');
    card.setAttribute('aria-label', `${movie.title} — créer un compte pour regarder`);
    const go = () => { window.location.href = './pages/inscription.html'; };
    card.addEventListener('click', go);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        go();
      }
    });
  }

  return card;
}

function fillRow(row, movies, isUpcoming, user) {
  row.replaceChildren(...movies.map((m, i) => createMovieCard(m, isUpcoming, user, i)));
}

/* « Tout voir » : déplie la rangée en grille (sans quitter la page) */
function setupExpandButtons() {
  document.querySelectorAll('[data-expand]').forEach((btn) => {
    const row = document.getElementById(btn.dataset.expand);
    if (!row) return;
    const arrows = document.querySelectorAll(`.arrow-btn[data-scroll="${btn.dataset.expand}"]`);

    if (!row.querySelector('.is-extra')) {
      btn.hidden = true; // rien de plus à montrer
      return;
    }

    btn.addEventListener('click', () => {
      const expanded = row.classList.toggle('is-expanded');
      btn.textContent = expanded ? 'Réduire' : 'Tout voir';
      btn.setAttribute('aria-expanded', String(expanded));
      arrows.forEach((a) => { a.disabled = expanded; });
    });
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  const trendingRow = document.getElementById('trendingRow');
  const upcomingRow = document.getElementById('upcomingRow');
  const quickStartForm = document.getElementById('quickStartForm');
  const currentUser = getCurrentUser();

  // Utilisateur connecté : bouton d'en-tête + plus de formulaire d'inscription rapide
  const headerActions = document.getElementById('headerAuthActions');
  if (currentUser && headerActions) {
    const link = createEl('a', 'btn btn-primary', `Mon espace (${currentUser.prenom})`);
    link.href = './pages/compte.html';
    headerActions.replaceChildren(link);
  }

  if (quickStartForm) {
    if (currentUser) {
      quickStartForm.style.display = 'none';
      const note = document.querySelector('.hero-note');
      if (note) note.style.display = 'none';
    } else {
      quickStartForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('heroEmail').value.trim();
        window.location.href = email
          ? `./pages/inscription.html?email=${encodeURIComponent(email)}`
          : './pages/inscription.html';
      });
    }
  }

  // Flèches de défilement horizontal
  document.querySelectorAll('.arrow-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const row = document.getElementById(btn.dataset.scroll);
      if (row) row.scrollBy({ left: Number(btn.dataset.dir) * 420, behavior: 'smooth' });
    });
  });

  // Chargement du catalogue
  const { trending, upcoming, live } = await fetchTMDBMovies();
  fillRow(trendingRow, trending, false, currentUser);
  fillRow(upcomingRow, upcoming, true, currentUser);
  setupExpandButtons();

  // Pied de page honnête sur l'origine des données (+ mention TMDB obligatoire)
  const status = document.getElementById('catalogStatus');
  const notice = document.getElementById('tmdbNotice');
  if (status) {
    status.textContent = live
      ? 'Catalogue en temps réel · données TMDB'
      : 'Catalogue de démonstration (titres fictifs)';
  }
  if (notice) notice.hidden = !live;
});
