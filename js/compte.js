const PLAN_DETAILS = {
  Essentiel: {
    label: 'Forfait Essentiel',
    quality: 'HD',
    description: 'Vos films et séries en haute définition sur 1 écran.'
  },
  Standard: {
    label: 'Forfait Standard',
    quality: 'Full HD',
    description: 'Vos films et séries en haute définition.'
  },
  Ultra: {
    label: 'Forfait Ultra',
    quality: '4K + HDR',
    description: 'Qualité 4K HDR et audio immersif sur tous vos écrans.'
  }
};

function getInitials(prenom = '', nom = '') {
  const p = prenom.trim().charAt(0).toUpperCase();
  const n = nom.trim().charAt(0).toUpperCase();
  return `${p}${n}` || 'SF';
}

function formatBirthdateLong(isoDate) {
  if (!isoDate) return 'Non renseignée';
  const dateObj = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(dateObj.getTime())) return isoDate;
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(dateObj);
}

document.addEventListener('DOMContentLoaded', () => {
  const currentUser = getCurrentUser();

  // Si aucun compte n'est connecté, rediriger vers la connexion
  if (!currentUser) {
    window.location.href = './connexion.html';
    return;
  }

  const initials = getInitials(currentUser.prenom, currentUser.nom);
  const fullName = `${currentUser.prenom} ${currentUser.nom.toUpperCase()}`.trim();

  document.getElementById('headerAvatar').textContent = initials;
  document.getElementById('cardAvatar').textContent = initials;
  document.getElementById('headerFirstName').textContent = currentUser.prenom;
  document.getElementById('welcomeHeading').textContent = `Bienvenue, ${fullName}`;

  document.getElementById('infoFullName').textContent = fullName;
  document.getElementById('infoNom').textContent = currentUser.nom;
  document.getElementById('infoPrenom').textContent = currentUser.prenom;
  document.getElementById('infoEmail').textContent = currentUser.email;
  document.getElementById('infoBirthdate').textContent = formatBirthdateLong(currentUser.dateNaissance);

  const planInfo = PLAN_DETAILS[currentUser.forfait] || PLAN_DETAILS.Standard;
  document.getElementById('infoPlanName').textContent = planInfo.label;
  document.getElementById('infoPlanQuality').textContent = planInfo.quality;
  document.getElementById('infoPlanDesc').textContent = planInfo.description;

  // Rendu de "Ma liste à voir"
  const watchlistGrid = document.getElementById('watchlistGrid');
  const watchlistCount = document.getElementById('watchlistCount');

  if (!Array.isArray(currentUser.watchlist)) {
    currentUser.watchlist = [...DEFAULT_WATCHLIST];
    setCurrentUserSession(currentUser);
  }

  function renderWatchlist() {
    const list = currentUser.watchlist;
    watchlistCount.textContent = `${list.length} ${list.length > 1 ? 'films' : 'film'}`;
    watchlistGrid.innerHTML = '';

    if (list.length === 0) {
      watchlistGrid.innerHTML = `
        <div class="empty-watchlist">
          <p>Votre liste à voir est vide pour le moment.</p>
        </div>
      `;
      return;
    }

    list.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'watchlist-card';
      card.innerHTML = `
        <div class="watchlist-poster-wrap">
          <button type="button" class="remove-btn" data-id="${item.id}">&#215; Retirer</button>
          <img src="${item.poster}" alt="${item.title}" loading="lazy" />
          <h3 class="watchlist-card-title">${item.title}</h3>
        </div>
        <p class="watchlist-card-meta">${item.meta}</p>
      `;

      card.querySelector('.remove-btn').addEventListener('click', () => {
        currentUser.watchlist = currentUser.watchlist.filter((m) => String(m.id) !== String(item.id));
        setCurrentUserSession(currentUser);
        renderWatchlist();
      });

      watchlistGrid.appendChild(card);
    });
  }

  renderWatchlist();

  // Déconnexion
  document.getElementById('logoutBtn').addEventListener('click', () => {
    clearCurrentUserSession();
    window.location.href = '../index.html';
  });
});