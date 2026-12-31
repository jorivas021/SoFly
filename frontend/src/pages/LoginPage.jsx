import React, { useState } from 'react';
import { validateEmail } from '../utils/validators.js';

export default function LoginPage({ onLogin, onGoSignup }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const clean = identifier.trim();
    if (clean.includes('@')) {
      const check = validateEmail(clean);
      if (!check.ok) {
        setError(check.error);
        return;
      }
    }
    setLoading(true);
    try {
      await onLogin(clean, password);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="relative min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl glass-panel p-7 sm:p-9 shadow-2xl">
        <div className="flex items-center justify-between mb-1.5">
          <h1 className="text-2xl font-bold text-white">Bon retour sur SoFly</h1>
          <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-semibold text-emerald-300">scrypt + HttpOnly</span>
        </div>
        <p className="text-xs sm:text-sm text-zinc-400 mb-6">Connectez-vous avec votre e-mail ou votre @pseudo.</p>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">E-mail ou @pseudo *</label>
            <input
              type="text"
              maxLength={100}
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="camille.dupont@example.com"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0d14] border border-white/12 text-sm text-white focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">Mot de passe *</label>
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                maxLength={128}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Votre mot de passe"
                className="w-full pl-3.5 pr-10 py-2.5 rounded-lg bg-[#0d0d14] border border-white/12 text-sm text-white focus:outline-none focus:border-purple-500"
              />
              <button type="button" onClick={() => setShowPw((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 text-xs">👁</button>
            </div>
          </div>

          {error && <div className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">{error}</div>}

          <button type="submit" disabled={loading} className="btn-gradient w-full py-2.5 rounded-lg text-sm font-semibold text-white">
            {loading ? 'Vérification...' : 'Se connecter'}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-white/[0.08] space-y-2 text-[11px] text-zinc-400">
          <div className="flex flex-wrap gap-2 justify-center">
            <button
              type="button"
              onClick={() => { setIdentifier('camille.dupont@example.com'); setPassword('SoFly@Demo2026!'); }}
              className="px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-purple-300"
            >
              Pré-remplir Démo (@camille.d)
            </button>
            <button
              type="button"
              onClick={() => { setIdentifier('admin@sofly.example'); setPassword('SoFly@Admin2026!'); }}
              className="px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-emerald-300"
            >
              Pré-remplir Admin
            </button>
          </div>
          <p className="text-center pt-2 text-xs">
            Nouveau sur SoFly ?{' '}
            <button type="button" onClick={onGoSignup} className="text-purple-400 hover:text-purple-300 font-medium">Créer un compte</button>
          </p>
        </div>
      </div>
    </section>
  );
}
