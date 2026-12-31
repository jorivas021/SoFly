export const PRESET_AVATARS = [
  { id: 'camille', label: 'Camille', src: '/assets/avatar-camille.jpg' },
  { id: 'lucas', label: 'Lucas', src: '/assets/avatar-lucas.jpg' },
  { id: 'lena', label: 'Léna', src: '/assets/avatar-lena.jpg' },
  { id: 'astro', label: 'Astronaute', src: '/assets/avatar-astro.jpg' }
];

export const PLANS = [
  { id: 'essentiel', name: 'Essentiel', quality: 'HD', price: '7,99 €/mois', desc: '1 écran · HD 720p · Sans engagement' },
  { id: 'standard', name: 'Standard', quality: 'Full HD', price: '12,99 €/mois', desc: '2 écrans · Full HD 1080p · Téléchargements' },
  { id: 'ultra', name: 'Ultra', quality: '4K + HDR', price: '17,99 €/mois', desc: '4 écrans · 4K HDR & Dolby Atmos' }
];

// Validates Nom (required) or Prénom (optional). Rejects HTML tags, scripts, digits, and unsafe symbols.
export function validatePersonName(val, { required = true, label = 'Ce champ' } = {}) {
  const clean = String(val || '').replace(/[\u0000-\u001F\u007F]/g, '').trim();
  if (!clean) {
    if (required) return { ok: false, error: `${label} est requis.` };
    return { ok: true, value: '' };
  }
  if (/[<>;"`\\/]/.test(clean)) {
    return { ok: false, error: 'Caractères HTML ou spéciaux interdits.' };
  }
  if (clean.length < 2 || clean.length > 40) {
    return { ok: false, error: `${label} doit contenir entre 2 et 40 caractères.` };
  }
  if (!/^[\p{L}][\p{L}\s'-]{1,39}$/u.test(clean)) {
    return { ok: false, error: 'Lettres, espaces, apostrophes et tirets uniquement.' };
  }
  return { ok: true, value: clean };
}

// Rejects numeric or invalid TLDs like .22, .2i, consecutive dots, etc.
export function validateEmail(val) {
  const clean = String(val || '').trim().toLowerCase();
  if (!clean || clean.length > 100) return { ok: false, error: 'Adresse e-mail invalide (max 100 caractères).' };
  if (clean.includes('..')) return { ok: false, error: 'Points consécutifs interdits.' };
  const parts = clean.split('@');
  if (parts.length !== 2) return { ok: false, error: 'Format e-mail invalide.' };
  const [local, domain] = parts;
  if (!local || local.length > 64 || !/^[a-z0-9](?:[a-z0-9._%+-]{0,62}[a-z0-9])?$/i.test(local)) {
    return { ok: false, error: 'Identifiant e-mail invalide.' };
  }
  if (!domain || !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/i.test(domain)) {
    return { ok: false, error: 'Domaine ou extension invalide (ex. .com, .fr — aucun chiffre dans le suffixe).' };
  }
  return { ok: true, value: clean };
}

export function validatePseudo(val) {
  const clean = String(val || '').trim().replace(/^@+/, '');
  if (clean.length < 3 || clean.length > 20) return { ok: false, error: '3 à 20 caractères requis.' };
  if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]{1,18}[a-zA-Z0-9]$/.test(clean)) {
    return { ok: false, error: 'Lettres, chiffres, . _ - uniquement (sans symbole au début/fin).' };
  }
  if (/\.\.|__|--/.test(clean)) return { ok: false, error: 'Pas de symboles consécutifs.' };
  return { ok: true, value: clean };
}

export function evaluatePassword(pw, context = {}) {
  const s = String(pw || '');
  const checks = {
    length: s.length >= 12,
    upper: /[A-Z]/.test(s),
    lower: /[a-z]/.test(s),
    digit: /[0-9]/.test(s),
    special: /[^A-Za-z0-9\s]/.test(s),
    noSpaces: !/\s/.test(s)
  };
  const lower = s.toLowerCase();
  const containsPersonal = ['nom', 'prenom', 'pseudo', 'email'].some((k) => {
    const t = String(context[k] || '').toLowerCase().split('@')[0].trim();
    return t.length >= 3 && lower.includes(t);
  });
  const ok = Object.values(checks).every(Boolean) && !containsPersonal;
  let score = 0;
  if (s.length >= 8) score++;
  if (checks.length) score++;
  if (checks.upper && checks.lower && checks.digit) score++;
  if (checks.special && !containsPersonal) score++;
  return { ok, score: containsPersonal ? Math.min(score, 1) : score, checks, containsPersonal };
}

export async function sanitizeAvatarFile(file) {
  if (!file) return { ok: false, error: 'Aucun fichier.' };
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    return { ok: false, error: 'Formats autorisés : JPG, PNG ou WebP (SVG interdit).' };
  }
  if (file.size > 2 * 1024 * 1024) return { ok: false, error: 'Maximum 2 Mo.' };

  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  const isWebp =
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
  if (!isJpeg && !isPng && !isWebp) {
    return { ok: false, error: 'Signature binaire invalide.' };
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const m = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, size, size);
        resolve({ ok: true, dataUrl: canvas.toDataURL('image/jpeg', 0.88) });
      };
      img.onerror = () => resolve({ ok: false, error: 'Image corrompue.' });
      img.src = reader.result;
    };
    reader.onerror = () => resolve({ ok: false, error: 'Erreur de lecture.' });
    reader.readAsDataURL(file);
  });
}
