// Remplace par ta clé API TMDB v3 gratuite (https://www.themoviedb.org/settings/api)
const TMDB_API_KEY = '9c88d4a02fe8e97ee0f188cba40f5423';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMG_BASE = 'https://image.tmdb.org/t/p/w500';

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

function createMovieCard(movie, isUpcoming = false) {
  const card = document.createElement('article');
  card.className = 'movie-card';

  let badgeHtml = '';
  if (isUpcoming && movie.releaseDate) {
    badgeHtml = `<span class="badge-tag badge-release">Sortie le ${movie.releaseDate}</span>`;
  } else if (movie.badge) {
    const cls = movie.badgeType === 'top' ? 'badge-top' : 'badge-new';
    badgeHtml = `<span class="badge-tag ${cls}">${movie.badge}</span>`;
  }

  card.innerHTML = `
    <div class="poster-box">
      ${badgeHtml}
      <img src="${movie.poster}" alt="${movie.title}" loading="lazy" />
      <h3 class="poster-title-overlay">${movie.title}</h3>
    </div>
    <p class="movie-meta">${movie.genre}</p>
  `;

  card.addEventListener('click', () => {
    window.location.href = './pages/inscription.html';
  });

  return card;
}

async function fetchTMDBMovies() {
  if (!TMDB_API_KEY) {
    return { trending: FALLBACK_TRENDING, upcoming: FALLBACK_UPCOMING };
  }

  try {
    const today = new Date().toISOString().split('T')[0];
    const [trendingRes, upcomingRes] = await Promise.all([
      fetch(`${TMDB_BASE_URL}/trending/movie/week?api_key=${TMDB_API_KEY}&language=fr-FR`),
      fetch(`${TMDB_BASE_URL}/discover/movie?api_key=${TMDB_API_KEY}&language=fr-FR&primary_release_date.gte=${today}&sort_by=popularity.desc`)
    ]);

    if (!trendingRes.ok || !upcomingRes.ok) throw new Error('Erreur réseau TMDB');

    const trendingData = await trendingRes.json();
    const upcomingData = await upcomingRes.json();

    const trending = trendingData.results.slice(0, 7).map((item, idx) => ({
      id: item.id,
      title: item.title,
      genre: `Film · Note ${item.vote_average ? item.vote_average.toFixed(1) : 'N/A'}/10`,
      badge: idx === 0 ? 'TOP 1' : idx === 2 ? 'NOUVEAU' : null,
      badgeType: idx === 0 ? 'top' : 'new',
      poster: item.poster_path ? `${TMDB_IMG_BASE}${item.poster_path}` : FALLBACK_TRENDING[idx % FALLBACK_TRENDING.length].poster
    }));

    const upcoming = upcomingData.results.slice(0, 7).map((item, idx) => ({
      id: item.id,
      title: item.title,
      genre: 'Film · Prochainement',
      releaseDate: formatFrenchDate(item.release_date),
      poster: item.poster_path ? `${TMDB_IMG_BASE}${item.poster_path}` : FALLBACK_UPCOMING[idx % FALLBACK_UPCOMING.length].poster
    }));

    return { trending, upcoming };
  } catch (error) {
    console.warn('Utilisation du catalogue local SoFly :', error.message);
    return { trending: FALLBACK_TRENDING, upcoming: FALLBACK_UPCOMING };
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  const trendingRow = document.getElementById('trendingRow');
  const upcomingRow = document.getElementById('upcomingRow');
  const quickStartForm = document.getElementById('quickStartForm');

  // Redirection fluide depuis le champ e-mail de l'accueil vers l'inscription
  if (quickStartForm) {
    quickStartForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('heroEmail').value.trim();
      const target = email
        ? `./pages/inscription.html?email=${encodeURIComponent(email)}`
        : './pages/inscription.html';
      window.location.href = target;
    });
  }

  // Boutons flèches de défilement horizontal
  document.querySelectorAll('.arrow-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const row = document.getElementById(btn.dataset.scroll);
      if (row) {
        row.scrollBy({ left: Number(btn.dataset.dir) * 420, behavior: 'smooth' });
      }
    });
  });

  // Chargement du catalogue
  const { trending, upcoming } = await fetchTMDBMovies();
  trending.forEach((movie) => trendingRow.appendChild(createMovieCard(movie, false)));
  upcoming.forEach((movie) => upcomingRow.appendChild(createMovieCard(movie, true)));

  // Si un utilisateur est déjà connecté, adapter le bouton header
  const currentUser = JSON.parse(localStorage.getItem('sofly_current_user') || 'null');
  const headerActions = document.getElementById('headerAuthActions');
  if (currentUser && headerActions) {
    headerActions.innerHTML = `
      <a href="./pages/compte.html" class="btn btn-primary">Mon espace (${currentUser.prenom})</a>
    `;
  }
});