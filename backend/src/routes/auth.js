import crypto from 'node:crypto';
import express from 'express';
import rateLimit from 'express-rate-limit';
import { getDb, saveDb } from '../db.js';
import {
  registerSchema,
  loginSchema,
  profileUpdateSchema,
  isStrictEmail,
  hashPassword,
  verifyPassword,
  generateSessionToken,
  hashToken,
  sanitizePublicUser
} from '../security.js';

const router = express.Router();
const SESSION_COOKIE = 'sofly_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Trop de tentatives. Veuillez réessayer dans quelques minutes.' }
});

function setSessionCookie(res, token) {
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: SESSION_TTL_MS,
    path: '/'
  });
}

export function requireAuth(req, res, next) {
  const token = req.cookies?.[SESSION_COOKIE];
  if (!token) return res.status(401).json({ error: 'Authentification requise.' });

  const db = getDb();
  const tokenHash = hashToken(token);
  const now = Date.now();
  const session = db.sessions.find((s) => s.token_hash === tokenHash && s.expires_at > now);
  if (!session) return res.status(401).json({ error: 'Session expirée ou invalide.' });

  const user = db.users.find((u) => u.id === session.user_id);
  if (!user) return res.status(401).json({ error: 'Compte introuvable.' });

  req.user = user;
  req.sessionHash = tokenHash;
  next();
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès réservé aux administrateurs.' });
  }
  next();
}

router.post('/register', authLimiter, (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Données invalides.' });
  }

  const data = parsed.data;
  const db = getDb();
  if (db.users.some((u) => u.email.toLowerCase() === data.email)) {
    return res.status(409).json({ error: 'Un compte existe déjà avec cette adresse e-mail.' });
  }
  if (db.users.some((u) => u.pseudo.toLowerCase() === data.pseudo.toLowerCase())) {
    return res.status(409).json({ error: 'Ce pseudo est déjà utilisé.' });
  }

  const { salt, hash } = hashPassword(data.password);
  const user = {
    id: `usr-${crypto.randomUUID()}`,
    nom: data.nom,
    prenom: data.prenom,
    pseudo: data.pseudo,
    email: data.email,
    dob: data.dob,
    plan: data.plan,
    role: 'user',
    avatar: data.avatar,
    password_hash: hash,
    password_salt: salt,
    created_at: new Date().toISOString()
  };

  const { token, hash: tokenHash } = generateSessionToken();
  db.users.push(user);
  db.sessions.push({ token_hash: tokenHash, user_id: user.id, expires_at: Date.now() + SESSION_TTL_MS });
  db.watchlist[user.id] = [];
  db.progress[user.id] = {};
  saveDb();

  setSessionCookie(res, token);
  return res.status(201).json({ user: sanitizePublicUser(user) });
});

router.post('/login', authLimiter, (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Identifiants invalides.' });
  }

  const { identifier, password } = parsed.data;
  if (identifier.includes('@') && !isStrictEmail(identifier)) {
    return res.status(400).json({ error: 'Adresse e-mail invalide (aucun chiffre dans le suffixe).' });
  }

  const db = getDb();
  const user = db.users.find(
    (u) => u.email.toLowerCase() === identifier || u.pseudo.toLowerCase() === identifier
  );

  if (!user || !verifyPassword(password, user.password_salt, user.password_hash)) {
    return res.status(401).json({ error: 'Identifiants incorrects.' });
  }

  const { token, hash: tokenHash } = generateSessionToken();
  db.sessions.push({ token_hash: tokenHash, user_id: user.id, expires_at: Date.now() + SESSION_TTL_MS });
  saveDb();

  setSessionCookie(res, token);
  return res.json({ user: sanitizePublicUser(user) });
});

router.post('/logout', (req, res) => {
  const token = req.cookies?.[SESSION_COOKIE];
  if (token) {
    const db = getDb();
    const tokenHash = hashToken(token);
    db.sessions = db.sessions.filter((s) => s.token_hash !== tokenHash);
    saveDb();
  }
  res.clearCookie(SESSION_COOKIE, { path: '/' });
  return res.json({ ok: true });
});

router.get('/me', requireAuth, (req, res) => {
  return res.json({ user: sanitizePublicUser(req.user) });
});

router.patch('/profile', requireAuth, (req, res) => {
  const parsed = profileUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Mise à jour invalide.' });
  }

  const db = getDb();
  const updates = parsed.data;
  if (updates.pseudo) {
    const exists = db.users.some(
      (u) => u.id !== req.user.id && u.pseudo.toLowerCase() === updates.pseudo.toLowerCase()
    );
    if (exists) return res.status(409).json({ error: 'Ce pseudo est déjà pris.' });
    req.user.pseudo = updates.pseudo;
  }
  if (updates.plan) req.user.plan = updates.plan;
  if (updates.avatar) req.user.avatar = updates.avatar;

  saveDb();
  return res.json({ user: sanitizePublicUser(req.user) });
});

export default router;
