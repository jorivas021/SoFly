const SOFLY_KEYS = {
  USERS: 'sofly_users_v1',
  CURRENT_USER: 'sofly_current_user',
  REMEMBERED_EMAIL: 'sofly_remembered_email'
};

const DEFAULT_WATCHLIST = [
  { id: 101, title: 'NUIT BLANCHE', meta: 'Thriller · Film', poster: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=500&q=80' },
  { id: 102, title: 'AU-DELÀ', meta: 'Science-fiction · Film', poster: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=500&q=80' },
  { id: 103, title: 'LES JOURS DORÉS', meta: 'Drame · Série', poster: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=500&q=80' },
  { id: 104, title: 'DERNIER VIRAGE', meta: 'Action · Film', poster: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=500&q=80' },
  { id: 105, title: 'LES OUBLIÉS', meta: 'Mystère · Série', poster: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=500&q=80' },
  { id: 106, title: 'ÉCUME', meta: 'Aventure · Film', poster: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=500&q=80' },
  { id: 107, title: 'DYNASTIE', meta: 'Drame · Série', poster: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=500&q=80' },
  { id: 201, title: 'HORIZON ROUGE', meta: 'Science-fiction · À venir', poster: 'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&w=500&q=80' }
];

function getSoFlyUsers() {
  try {
    return JSON.parse(localStorage.getItem(SOFLY_KEYS.USERS) || '[]');
  } catch {
    return [];
  }
}

function saveSoFlyUsers(users) {
  localStorage.setItem(SOFLY_KEYS.USERS, JSON.stringify(users));
}

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem(SOFLY_KEYS.CURRENT_USER) || 'null');
  } catch {
    return null;
  }
}

function setCurrentUserSession(user) {
  localStorage.setItem(SOFLY_KEYS.CURRENT_USER, JSON.stringify(user));

  const users = getSoFlyUsers();
  const idx = users.findIndex((u) => u.email.toLowerCase() === user.email.toLowerCase());
  if (idx !== -1) {
    users[idx] = user;
    saveSoFlyUsers(users);
  }
}

function clearCurrentUserSession() {
  localStorage.removeItem(SOFLY_KEYS.CURRENT_USER);
}