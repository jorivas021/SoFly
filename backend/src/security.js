import crypto from 'node:crypto';
import { z } from 'zod';

const RESERVED_PSEUDOS = new Set([
  'admin', 'administrator', 'root', 'system', 'sofly', 'support', 'moderator', 'staff'
]);

const WEAK_PASSWORDS = new Set([
  'password123!', 'azertyuiop12!', 'qwertyuiop12!', 'sofly123456!', 'motdepasse12!'
]);

export function sanitizeText(str, maxLen = 500) {
  if (typeof str !== 'string') return '';
  return str.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

// Strict email validation: rejects numeric or invalid suffixes like .22, .2i, consecutive dots
export function isStrictEmail(val) {
  if (typeof val !== 'string') return false;
  const clean = val.trim().toLowerCase();
  if (clean.length < 6 || clean.length > 100 || clean.includes('..')) return false;
  const parts = clean.split('@');
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  if (!local || local.length > 64 || !/^[a-z0-9](?:[a-z0-9._%+-]{0,62}[a-z0-9])?$/i.test(local)) return false;
  return /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/i.test(domain);
}

export function isSafeMediaUrl(url) {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (/^\/assets\/[a-zA-Z0-9._-]+\.(jpg|jpeg|png|webp)$/i.test(trimmed)) return true;
  if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed) && trimmed.length <= 2 * 1024 * 1024) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidAge(isoDate) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return false;
  const dob = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(dob.getTime())) return false;
  const now = new Date();
  let age = now.getUTCFullYear() - dob.getUTCFullYear();
  const m = now.getUTCMonth() - dob.getUTCMonth();
  if (m < 0 || (m === 0 && now.getUTCDate() < dob.getUTCDate())) age--;
  return dob <= now && age >= 13 && age <= 120;
}

export const registerSchema = z.object({
  nom: z.string().trim().min(2, 'Minimum 2 caractères').max(40, 'Maximum 40 caractères')
    .regex(/^[\p{L}][\p{L}\s'-]{1,39}$/u, 'Nom invalide : lettres, espaces, apostrophes et tirets uniquement (HTML interdit)'),
  prenom: z.preprocess(
    (v) => (v == null ? '' : String(v).trim()),
    z.string().max(40, 'Maximum 40 caractères')
      .refine(
        (v) => v === '' || (v.length >= 2 && /^[\p{L}][\p{L}\s'-]{1,39}$/u.test(v)),
        'Prénom invalide : lettres, espaces, apostrophes et tirets uniquement (HTML interdit)'
      )
  ),
  pseudo: z.string().trim().min(3, 'Minimum 3 caractères').max(20, 'Maximum 20 caractères')
    .transform((v) => v.replace(/^@+/, ''))
    .refine((v) => /^[a-zA-Z0-9][a-zA-Z0-9._-]{1,18}[a-zA-Z0-9]$/.test(v), 'Caractères autorisés : lettres, chiffres, . _ -')
    .refine((v) => !/\.\.|__|--/.test(v), 'Pas de symboles consécutifs')
    .refine((v) => !RESERVED_PSEUDOS.has(v.toLowerCase()), 'Ce pseudo est réservé'),
  email: z.string().trim().max(100, 'Maximum 100 caractères')
    .transform((v) => v.toLowerCase())
    .refine(isStrictEmail, 'Adresse e-mail invalide (ex. .com, .fr — aucun chiffre dans le suffixe)'),
  dob: z.string().refine(isValidAge, 'Âge minimum requis : 13 ans'),
  password: z.string().min(12, 'Minimum 12 caractères').max(128)
    .refine((v) => /[A-Z]/.test(v), 'Au moins une majuscule requise')
    .refine((v) => /[a-z]/.test(v), 'Au moins une minuscule requise')
    .refine((v) => /[0-9]/.test(v), 'Au moins un chiffre requis')
    .refine((v) => /[^A-Za-z0-9\s]/.test(v), 'Au moins un caractère spécial requis')
    .refine((v) => !/\s/.test(v), 'Aucun espace autorisé')
    .refine((v) => !WEAK_PASSWORDS.has(v.toLowerCase()), 'Mot de passe trop courant'),
  plan: z.enum(['essentiel', 'standard', 'ultra']).default('standard'),
  avatar: z.string().default('/assets/avatar-camille.jpg')
    .refine(isSafeMediaUrl, 'Image de profil invalide')
}).superRefine((data, ctx) => {
  const lower = data.password.toLowerCase();
  const tokens = [data.nom, data.prenom, data.pseudo, data.email.split('@')[0]]
    .map((t) => (t || '').toLowerCase())
    .filter((t) => t.length >= 3);
  if (tokens.some((t) => lower.includes(t))) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['password'],
      message: 'Le mot de passe ne doit pas contenir vos informations personnelles.'
    });
  }
});

export const loginSchema = z.object({
  identifier: z.string().trim().min(3).max(100).transform((v) => v.toLowerCase().replace(/^@+/, '')),
  password: z.string().min(1).max(128)
});

export const profileUpdateSchema = z.object({
  pseudo: z.string().trim().min(3).max(20)
    .transform((v) => v.replace(/^@+/, ''))
    .refine((v) => /^[a-zA-Z0-9][a-zA-Z0-9._-]{1,18}[a-zA-Z0-9]$/.test(v), 'Pseudo invalide')
    .refine((v) => !RESERVED_PSEUDOS.has(v.toLowerCase()), 'Ce pseudo est réservé')
    .optional(),
  plan: z.enum(['essentiel', 'standard', 'ultra']).optional(),
  avatar: z.string().refine(isSafeMediaUrl, 'URL avatar invalide').optional()
});

export const sourceSchema = z.object({
  episode_num: z.number().int().min(1).max(999).nullable().optional(),
  episode_title: z.string().trim().max(120).optional(),
  episode_duration: z.string().trim().max(30).optional(),
  episode_summary: z.string().trim().max(500).optional(),
  label: z.string().trim().min(2).max(60),
  lang: z.enum(['VF', 'VOSTFR', 'VO']),
  stream_type: z.enum(['mp4', 'hls', 'youtube']),
  stream_url: z.string().trim().max(1000).refine((u) => {
    if (/^[A-Za-z0-9_-]{6,20}$/.test(u)) return true; // YouTube key
    try {
      const parsed = new URL(u);
      return parsed.protocol === 'https:';
    } catch {
      return false;
    }
  }, 'URL HTTPS ou identifiant YouTube valide requis'),
  subtitle_url: z.string().trim().max(1000).optional().nullable()
});

// Password hashing using Node.js native scrypt + random 16-byte salt
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

export function verifyPassword(password, salt, expectedHash) {
  if (!password || !salt || !expectedHash) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function generateSessionToken() {
  const token = crypto.randomBytes(32).toString('hex');
  const hash = hashToken(token);
  return { token, hash };
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

export function sanitizePublicUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    nom: user.nom,
    prenom: user.prenom,
    pseudo: user.pseudo,
    email: user.email,
    dob: user.dob,
    plan: user.plan,
    role: user.role,
    avatar: user.avatar
  };
}
