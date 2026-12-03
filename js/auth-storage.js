/* ==========================================================================
   SoFly — stockage local (démo) : comptes, session, forfaits
   Aucune donnée n'est envoyée à un serveur : tout reste dans le navigateur.
   ========================================================================== */

const SOFLY_KEYS = {
  USERS: 'sofly_users_v1',
  SESSION: 'sofly_session',
  REMEMBERED_EMAIL: 'sofly_remembered_email',
  LEGACY_SESSION: 'sofly_current_user' // ancienne clé (session complète, mot de passe inclus)
};

/* Source unique de vérité pour les forfaits (mêmes textes partout) */
const PLANS = {
  Essentiel: {
    label: 'Forfait Essentiel',
    price: '7,99 €',
    quality: 'HD 720p',
    screens: '1 écran',
    description: 'Vos films et séries en HD 720p sur 1 écran.'
  },
  Standard: {
    label: 'Forfait Standard',
    price: '11,99 €',
    quality: 'Full HD 1080p',
    screens: '2 écrans simultanés',
    description: 'Vos films et séries en Full HD 1080p sur 2 écrans simultanés.'
  },
  Ultra: {
    label: 'Forfait Ultra',
    price: '16,99 €',
    quality: '4K + HDR',
    screens: '4 écrans',
    description: 'Qualité 4K HDR, audio spatial et 4 écrans simultanés.'
  }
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

/* ---------- Utilitaires DOM (évite innerHTML => pas d'injection HTML) ---------- */
function createEl(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/* ---------- Comptes ---------- */
function getSoFlyUsers() {
  try {
    const users = JSON.parse(localStorage.getItem(SOFLY_KEYS.USERS) || '[]');
    return Array.isArray(users) ? users : [];
  } catch {
    return [];
  }
}

function saveSoFlyUsers(users) {
  try {
    localStorage.setItem(SOFLY_KEYS.USERS, JSON.stringify(users));
    return true;
  } catch {
    return false; // stockage plein ou navigation privée bloquée
  }
}

function updateUser(user) {
  const users = getSoFlyUsers();
  const idx = users.findIndex((u) => u.id === user.id);
  if (idx === -1) return false;
  users[idx] = user;
  return saveSoFlyUsers(users);
}

/* ---------- Mots de passe : SHA-256 + sel (Web Crypto) ----------
   Démo pédagogique : mieux que le texte clair, mais ce n'est PAS de la
   vraie sécurité (tout est côté navigateur). En production : serveur + bcrypt/argon2. */
function bytesToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function generateSalt() {
  return bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
}

async function hashPassword(password, salt) {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error('Web Crypto indisponible (utilisez HTTPS ou localhost).');
  }
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return bytesToHex(new Uint8Array(digest));
}

/* ---------- Session ----------
   On ne garde que l'identifiant. "Se souvenir de moi" => localStorage,
   sinon sessionStorage (la session disparaît à la fermeture de l'onglet). */
function getSessionId() {
  for (const store of [sessionStorage, localStorage]) {
    try {
      const session = JSON.parse(store.getItem(SOFLY_KEYS.SESSION) || 'null');
      if (session && session.id != null) return session.id;
    } catch {
      /* session corrompue : ignorée */
    }
  }
  return null;
}

function getCurrentUser() {
  const id = getSessionId();
  if (id == null) return null;
  return getSoFlyUsers().find((u) => u.id === id) || null;
}

function startSession(user, remember = false) {
  clearCurrentUserSession();
  const store = remember ? localStorage : sessionStorage;
  store.setItem(SOFLY_KEYS.SESSION, JSON.stringify({ id: user.id }));
}

function clearCurrentUserSession() {
  sessionStorage.removeItem(SOFLY_KEYS.SESSION);
  localStorage.removeItem(SOFLY_KEYS.SESSION);
  localStorage.removeItem(SOFLY_KEYS.LEGACY_SESSION);
}
