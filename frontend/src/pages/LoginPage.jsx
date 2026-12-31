import React, { useState } from 'react';
import { validateEmail } from '../utils/validators.js';

const MOSAIC_POSTERS = [
  '/assets/nuit-blanche.jpg',
  '/assets/au-dela.jpg',
  '/assets/les-jours-dores.jpg',
  '/assets/dernier-virage.jpg',
  '/assets/les-oublies.jpg',
  '/assets/ecume.jpg',
  '/assets/dynastie.jpg',
  '/assets/horizon-rouge.jpg'
];

function MosaicBackground() {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 opacity-25 scale-105 blur-[1px]">
        {MOSAIC_POSTERS.map((src, i) => (
          <img
            key={src + i}
            src={src}
            alt=""
            className="w-full h-64 sm:h-80 object-cover rounded-xl"
          />
        ))}
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-[#09090d]/85 via-[#09090d]/70 to-[#09090d]" />
    </div>
  );
}

export default function LoginPage({ onLogin, onGoSignup }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(false);
  const [hp, setHp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (hp) return; // Anti-bot honeypot
    setError('');
    const clean = identifier.trim();
    if (!clean || !password) {
      setError('Identifiants requis.');
      return;
    }
    if (clean.includes('@')) {
      const check = validateEmail(clean);
      if (!check.ok) {
        setError(check.error);
        return;
      }
    }
    setLoading(true);
    try {
      await onLogin(clean, password, remember);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <MosaicBackground />
      <section className="relative z-10 min-h-[calc(100vh-130px)] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl glass-panel p-7 sm:p-9 shadow-2xl">
          <div className="mb-1.5">
            <h1 className="text-2xl font-bold text-white">Bon retour sur SoFly</h1>
          </div>
          <p className="text-xs sm:text-sm text-zinc-400 mb-6">
            Vos histoires vous attendent. Reprenez l'expérience.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {/* Honeypot anti-bot */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={hp}
              onChange={(e) => setHp(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />

            <div>
              <label htmlFor="login-email" className="block text-xs font-medium text-zinc-300 mb-1.5">
                Adresse e-mail ou @pseudo *
              </label>
              <input
                id="login-email"
                type="text"
                maxLength={100}
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="vous@exemple.com ou @pseudo"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0d14] border border-white/12 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-medium text-zinc-300 mb-1.5">
                Mot de passe *
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPw ? 'text' : 'password'}
                  maxLength={128}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Votre mot de passe"
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-lg bg-[#0d0d14] border border-white/12 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  aria-label="Afficher ou masquer le mot de passe"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white text-xs"
                >
                  {showPw ? '🙈' : '👁'}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-xs text-zinc-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="rounded bg-[#0d0d14] border-white/20 text-purple-600 focus:ring-purple-500"
              />
              <span>Se souvenir de moi</span>
            </label>

            {error && (
              <div className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-gradient w-full py-2.5 rounded-lg text-sm font-semibold text-white"
            >
              {loading ? 'Vérification...' : 'Se connecter'}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-white/[0.08] text-center">
            <p className="text-xs text-zinc-400">
              Nouveau sur SoFly ?{' '}
              <button
                type="button"
                onClick={onGoSignup}
                className="text-purple-400 hover:text-purple-300 font-medium ml-1"
              >
                Créer un compte
              </button>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
