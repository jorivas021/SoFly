import React, { useState } from 'react';
import { PRESET_AVATARS, PLANS, validateEmail, validatePseudo, evaluatePassword, sanitizeAvatarFile } from '../utils/validators.js';

export default function SignupPage({ prefillEmail = '', onRegister, onGoLogin }) {
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [pseudo, setPseudo] = useState('');
  const [email, setEmail] = useState(prefillEmail);
  const [dob, setDob] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [plan, setPlan] = useState('standard');
  const [avatar, setAvatar] = useState(PRESET_AVATARS[0].src);
  const [cgu, setCgu] = useState(false);
  const [error, setError] = useState('');
  const [avatarError, setAvatarError] = useState('');
  const [loading, setLoading] = useState(false);

  const emailRes = email ? validateEmail(email) : null;
  const pseudoRes = pseudo ? validatePseudo(pseudo) : null;
  const pwEval = evaluatePassword(password, { nom, prenom, pseudo, email });

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    setAvatarError('');
    if (!file) return;
    const res = await sanitizeAvatarFile(file);
    if (!res.ok) {
      setAvatarError(res.error);
      e.target.value = '';
      return;
    }
    setAvatar(res.dataUrl);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validateEmail(email).ok) return setError(validateEmail(email).error);
    if (!validatePseudo(pseudo).ok) return setError(validatePseudo(pseudo).error);
    if (!pwEval.ok) return setError('Mot de passe trop faible (12+ car., majuscule, minuscule, chiffre, symbole, sans info perso).');
    if (password !== password2) return setError('Les mots de passe ne correspondent pas.');
    if (!cgu) return setError('Veuillez accepter les Conditions Générales d’Utilisation.');

    setLoading(true);
    try {
      await onRegister({ nom, prenom, pseudo, email, dob, password, plan, avatar });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="relative min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-xl rounded-2xl glass-panel p-6 sm:p-9 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
          <h1 className="text-2xl font-bold text-white">Créez votre compte SoFly</h1>
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-semibold text-emerald-300">
            Zero-Trust · scrypt
          </span>
        </div>
        <p className="text-xs sm:text-sm text-zinc-400 mb-6">Validation stricte côté client et côté serveur.</p>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="rounded-xl bg-[#0d0d14] border border-white/10 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-200">Photo de profil</span>
              <span className="text-[10px] text-zinc-400">JPG / PNG / WebP · 2 Mo max</span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <img src={avatar} alt="Avatar" className="w-14 h-14 rounded-full object-cover border-2 border-purple-500" />
              <div className="flex items-center gap-2">
                {PRESET_AVATARS.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setAvatar(av.src)}
                    className={`w-10 h-10 rounded-full overflow-hidden border-2 ${avatar === av.src ? 'border-purple-500 scale-105' : 'border-white/15 opacity-75'}`}
                  >
                    <img src={av.src} alt={av.label} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
              <label className="ml-auto cursor-pointer px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-xs text-zinc-200">
                Importer
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAvatarUpload} className="sr-only" />
              </label>
            </div>
            {avatarError && <p className="text-[11px] text-rose-400">{avatarError}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Nom *</label>
              <input type="text" maxLength={40} required value={nom} onChange={(e) => setNom(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0d14] border border-white/12 text-sm text-white focus:outline-none focus:border-purple-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Prénom(s) *</label>
              <input type="text" maxLength={40} required value={prenom} onChange={(e) => setPrenom(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0d14] border border-white/12 text-sm text-white focus:outline-none focus:border-purple-500" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Pseudo *</label>
              <input type="text" maxLength={20} required value={pseudo} onChange={(e) => setPseudo(e.target.value)} placeholder="cinephile_96"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0d14] border border-white/12 text-sm text-white focus:outline-none focus:border-purple-500" />
              {pseudoRes && <p className={`mt-1 text-[11px] ${pseudoRes.ok ? 'text-emerald-400' : 'text-rose-400'}`}>{pseudoRes.ok ? `✓ @${pseudoRes.value}` : pseudoRes.error}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Date de naissance * (13+)</label>
              <input type="date" required value={dob} onChange={(e) => setDob(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0d14] border border-white/12 text-sm text-white [color-scheme:dark] focus:outline-none focus:border-purple-500" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">Adresse e-mail *</label>
            <input type="email" maxLength={100} required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@exemple.com"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0d14] border border-white/12 text-sm text-white focus:outline-none focus:border-purple-500" />
            {emailRes && <p className={`mt-1 text-[11px] ${emailRes.ok ? 'text-emerald-400' : 'text-rose-400'}`}>{emailRes.ok ? '✓ Adresse e-mail valide' : emailRes.error}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Mot de passe (12+ car.) *</label>
              <input type="password" maxLength={128} required value={password} onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0d14] border border-white/12 text-sm text-white focus:outline-none focus:border-purple-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Confirmation *</label>
              <input type="password" maxLength={128} required value={password2} onChange={(e) => setPassword2(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0d14] border border-white/12 text-sm text-white focus:outline-none focus:border-purple-500" />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {[1, 2, 3, 4].map((i) => {
              const colors = ['bg-rose-500', 'bg-amber-400', 'bg-purple-500', 'bg-emerald-400'];
              return <div key={i} className={`h-1 rounded-full ${i <= pwEval.score ? colors[Math.max(0, pwEval.score - 1)] : 'bg-white/10'}`} />;
            })}
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {PLANS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPlan(p.id)}
                className={`rounded-xl p-3 text-left border transition-all ${plan === p.id ? 'border-purple-500 bg-purple-950/30' : 'border-white/12 bg-[#0d0d14]'}`}
              >
                <div className="text-xs font-bold text-white">{p.name}</div>
                <div className="text-[11px] text-purple-300">{p.quality}</div>
              </button>
            ))}
          </div>

          <label className="flex items-start gap-2 text-xs text-zinc-300 cursor-pointer">
            <input type="checkbox" checked={cgu} onChange={(e) => setCgu(e.target.checked)} className="mt-0.5" />
            <span>J'accepte les CGU et la Politique de confidentialité *</span>
          </label>

          {error && <div className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">{error}</div>}

          <button type="submit" disabled={loading} className="btn-gradient w-full py-2.5 rounded-lg text-sm font-semibold text-white">
            {loading ? 'Création sécurisée...' : 'Créer mon compte'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-zinc-400">
          Déjà inscrit ? <button type="button" onClick={onGoLogin} className="text-purple-400 hover:text-purple-300 font-medium">Se connecter</button>
        </p>
      </div>
    </section>
  );
}
