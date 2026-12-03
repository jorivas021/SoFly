function getInitials(prenom = '', nom = '') {
  const p = prenom.trim().charAt(0).toUpperCase();
  const n = nom.trim().charAt(0).toUpperCase();
  return `${p}${n}` || 'SF';
}

function formatBirthdateLong(isoDate) {
  if (!isoDate) return 'Non renseignée';
  const dateObj = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(dateObj.getTime())) return isoDate;
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(dateObj);
}

function createWatchlistCard(item, onRemove) {
  const card = createEl('article', 'watchlist-card');
  const wrap = createEl('div', 'watchlist-poster-wrap');

  const removeBtn = createEl('button', 'remove-btn', '× Retirer');
  removeBtn.type = 'button';
  removeBtn.setAttribute('aria-label', `Retirer ${item.title} de ma liste`);
  removeBtn.addEventListener('click', () => onRemove(item));

  const img = document.createElement('img');
  img.src = item.poster;
  img.alt = item.title;
  img.loading = 'lazy';

  wrap.append(removeBtn, img, createEl('h3', 'watchlist-card-title', item.title));
  card.append(wrap, createEl('p', 'watchlist-card-meta', item.meta));
  return card;
}

document.addEventListener('DOMContentLoaded', () => {
  const currentUser = getCurrentUser();

  // Aucun compte connecté : retour à la connexion
  if (!currentUser) {
    window.location.replace('./connexion.html');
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

  const plan = PLANS[currentUser.forfait] || PLANS.Standard;
  document.getElementById('infoPlanName').textContent = plan.label;
  document.getElementById('infoPlanQuality').textContent = plan.quality;
  document.getElementById('infoPlanDesc').textContent = `${plan.description} ${plan.price} / mois.`;

  // Ma liste à voir
  const watchlistGrid = document.getElementById('watchlistGrid');
  const watchlistCount = document.getElementById('watchlistCount');

  if (!Array.isArray(currentUser.watchlist)) {
    currentUser.watchlist = [...DEFAULT_WATCHLIST];
    updateUser(currentUser);
  }

  function removeFromWatchlist(item) {
    currentUser.watchlist = currentUser.watchlist.filter((m) => String(m.id) !== String(item.id));
    updateUser(currentUser);
    renderWatchlist();
  }

  function renderWatchlist() {
    const list = currentUser.watchlist;
    watchlistCount.textContent = `${list.length} ${list.length > 1 ? 'films' : 'film'}`;
    watchlistGrid.replaceChildren();

    if (list.length === 0) {
      const empty = createEl('div', 'empty-watchlist');
      const text = createEl('p', '', 'Votre liste à voir est vide pour le moment. ');
      const link = createEl('a', '', 'Parcourir le catalogue');
      link.href = '../index.html#catalogue';
      text.append(link);
      empty.append(text);
      watchlistGrid.append(empty);
      return;
    }

    list.forEach((item) => watchlistGrid.append(createWatchlistCard(item, removeFromWatchlist)));
  }

  renderWatchlist();

  // Déconnexion
  document.getElementById('logoutBtn').addEventListener('click', () => {
    clearCurrentUserSession();
    window.location.href = '../index.html';
  });
});
