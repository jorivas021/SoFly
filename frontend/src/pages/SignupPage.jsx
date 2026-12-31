import React, { useMemo, useState } from 'react';
import {
  PRESET_AVATARS,
  PLANS,
  validatePersonName,
  validateEmail,
  validatePseudo,
  evaluatePassword,
  sanitizeAvatarFile
} from '../utils/validators.js';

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

export default function SignupPage({ prefillEmail = '', onRegister, onGoLogin }) {
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [pseudo, setPseudo] = useState('');
  const [email, setEmail] = useState(prefillEmail);
  const [dob, setDob] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showPw2, setShowPw2] = useState(false);
  const [plan, setPlan] = useState('standard');
  const [avatar, setAvatar] = useState(PRESET_AVATARS[0].src);
  const [captchaAns, setCaptchaAns] = useState('');
  const [cgu, setCgu] = useState(false);
  const [hp, setHp] = useState('');
  const [error, setError] = useState('');
  const [avatarError, setAvatarError] = useState('');
  const [loading, setLoading] = useState(false);

  const captcha = useMemo(
    () => ({ a: Math.floor(Math.random() * 8) + 2, b: Math.floor(Math.random() * 8) + 1 }),
    []
  );

  const nomRes = nom ? validatePersonName(nom, { required: true, label: 'Le nom' }) : null;
  const prenomRes = prenom ? validatePersonName(prenom, { required: false, label: 'Le prénom' }) : null;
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
    if (hp) return; // Anti-bot honeypot
    setError('');

    const nomCheck = validatePersonName(nom, { required: true, label: 'Le nom' });
    if (!nomCheck.ok) return setError(nomCheck.error);

    const prenomCheck = validatePersonName(prenom, { required: false, label: 'Le prénom' });
    if (!prenomCheck.ok) return setError(prenomCheck.error);

    const pseudoCheck = validatePseudo(pseudo);
    if (!pseudoCheck.ok) return setError(pseudoCheck.error);

    const emailCheck = validateEmail(email);
    if (!emailCheck.ok) return setError(emailCheck.error);

    if (!dob) return setError('Veuillez renseigner votre date de naissance.');

    if (!pwEval.ok) {
      return setError('Mot de passe trop faible (12+ car., majuscule, minuscule, chiffre, symbole, sans info perso).');
    }
    if (password !== password2) return setError('Les mots de passe ne correspondent pas.');
    if (Number(captchaAns) !== captcha.a + captcha.b) {
      return setError('Vérification anti-robot incorrecte.');
    }
    if (!cgu) return setError('Veuillez accepter les Conditions Générales d’Utilisation.');

    setLoading(true);
    try {
      await onRegister({
        nom: nomCheck.value,
        prenom: prenomCheck.value,
        pseudo: pseudoCheck.value,
        email: emailCheck.value,
        dob,
        password,
        plan,
        avatar
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const chkClass = (ok) => (ok ? 'text-emerald-400 font-medium' : 'text-zinc-400');

  return (
    <>
      <MosaicBackground />
      <section className="relative z-10 min-h-[calc(100vh-130px)] flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-xl rounded-2xl glass-panel p-6 sm:p-9 shadow-2xl">
          <div className="mb-1.5">
            <h1 className="text-2xl font-bold text-white">Créez votre compte SoFly</h1>
          </div>
          <p className="text-xs sm:text-sm text-zinc-400 mb-6">
            Rejoignez SoFly et profitez d'un espace personnalisé et sécurisé.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {/* Honeypot anti-bot */}
            <input
              type="text"
              name="company_url"
              tabIndex={-1}
              autoComplete="off"
              value={hp}
              onChange={(e) => setHp(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />

            {/* Photo de profil */}
            <div className="rounded-xl bg-[#0d0d14] border border-white/10 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-zinc-200">Photo de profil</span>
                <span className="text-[10px] text-zinc-400">JPG / PNG / WebP · 2 Mo max (EXIF nettoyé)</span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <img
                  src={avatar}
                  alt="Aperçu avatar"
                  className="w-14 h-14 rounded-full object-cover border-2 border-purple-500 shadow-lg shrink-0"
                />
                <div className="flex items-center gap-2">
                  {PRESET_AVATARS.map((av) => (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => { setAvatar(av.src); setAvatarError(''); }}
                      title={av.label}
                      className={`w-10 h-10 rounded-full overflow-hidden border-2 transition-all ${avatar === av.src ? 'border-purple-500 scale-105' : 'border-white/15 opacity-70 hover:opacity-100'}`}
                    >
                      <img src={av.src} alt={av.label} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
                <label className="ml-auto cursor-pointer px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-xs font-medium text-zinc-200 transition-colors">
                  Importer une photo
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAvatarUpload} className="sr-only" />
                </label>
              </div>
              {avatarError && <p className="text-[11px] text-rose-400">{avatarError}</p>}
            </div>

            {/* Nom & Prénom(s) optionnel */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="signup-nom" className="block text-xs font-medium text-zinc-300 mb-1.5">Nom *</label>
                <input
                  id="signup-nom"
                  type="text"
                  maxLength={40}
                  required
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  placeholder="Votre nom"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0d14] border border-white/12 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
                />
                {nomRes && !nomRes.ok && <p className="mt-1 text-[11px] text-rose-400">{nomRes.error}</p>}
              </div>
              <div>
                <label htmlFor="signup-prenom" className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Prénom(s) <span className="text-zinc-500 font-normal">(optionnel)</span>
                </label>
                <input
                  id="signup-prenom"
                  type="text"
                  maxLength={40}
                  value={prenom}
                  onChange={(e) => setPrenom(e.target.value)}
                  placeholder="Votre prénom"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0d14] border border-white/12 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
                />
                {prenomRes && !prenomRes.ok && <p className="mt-1 text-[11px] text-rose-400">{prenomRes.error}</p>}
              </div>
            </div>

            {/* Pseudo & Date de naissance */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="signup-pseudo" className="block text-xs font-medium text-zinc-300 mb-1.5">Pseudo d'utilisateur *</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 text-sm">@</span>
                  <input
                    id="signup-pseudo"
                    type="text"
                    maxLength={20}
                    required
                    value={pseudo}
                    onChange={(e) => setPseudo(e.target.value)}
                    placeholder="cinephile_96"
                    className="w-full pl-8 pr-3.5 py-2.5 rounded-lg bg-[#0d0d14] border border-white/12 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
                  />
                </div>
                {pseudoRes ? (
                  <p className={`mt-1 text-[11px] ${pseudoRes.ok ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {pseudoRes.ok ? `✓ @${pseudoRes.value}` : pseudoRes.error}
                  </p>
                ) : (
                  <p className="mt-1 text-[11px] text-zinc-400">3 à 20 car. (lettres, chiffres, . _ -)</p>
                )}
              </div>
              <div>
                <label htmlFor="signup-dob" className="block text-xs font-medium text-zinc-300 mb-1.5">Date de naissance * (13+ ans)</label>
                <input
                  id="signup-dob"
                  type="date"
                  required
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0d14] border border-white/12 text-sm text-white [color-scheme:dark] focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="signup-email" className="block text-xs font-medium text-zinc-300 mb-1.5">Adresse e-mail *</label>
              <input
                id="signup-email"
                type="email"
                maxLength={100}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vous@exemple.com"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0d14] border border-white/12 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
              />
              {emailRes && (
                <p className={`mt-1 text-[11px] ${emailRes.ok ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {emailRes.ok ? '✓ Adresse e-mail valide' : emailRes.error}
                </p>
              )}
            </div>

            {/* Mot de passe ultra-sécurisé */}
            <div>
              <label htmlFor="signup-pw" className="block text-xs font-medium text-zinc-300 mb-1.5">Mot de passe ultra-sécurisé *</label>
              <div className="relative">
                <input
                  id="signup-pw"
                  type={showPw ? 'text' : 'password'}
                  maxLength={128}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 12 caractères complexes"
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
              <div className="grid grid-cols-4 gap-1.5 mt-2">
                {[1, 2, 3, 4].map((i) => {
                  const colors = ['bg-rose-500', 'bg-amber-400', 'bg-purple-500', 'bg-emerald-400'];
                  return (
                    <div
                      key={i}
                      className={`h-1 rounded-full transition-colors ${i <= pwEval.score ? colors[Math.max(0, pwEval.score - 1)] : 'bg-white/10'}`}
                    />
                  );
                })}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 mt-2 text-[11px]">
                <span className={chkClass(pwEval.checks.length)}>{pwEval.checks.length ? '✓' : '○'} 12+ caractères</span>
                <span className={chkClass(pwEval.checks.upper)}>{pwEval.checks.upper ? '✓' : '○'} 1 majuscule</span>
                <span className={chkClass(pwEval.checks.lower)}>{pwEval.checks.lower ? '✓' : '○'} 1 minuscule</span>
                <span className={chkClass(pwEval.checks.digit)}>{pwEval.checks.digit ? '✓' : '○'} 1 chiffre</span>
                <span className={chkClass(pwEval.checks.special)}>{pwEval.checks.special ? '✓' : '○'} 1 symbole (!@#...)</span>
                <span className={chkClass(!pwEval.containsPersonal)}>{!pwEval.containsPersonal ? '✓' : '○'} Aucune info perso</span>
              </div>
            </div>

            {/* Confirmer mot de passe */}
            <div>
              <label htmlFor="signup-pw2" className="block text-xs font-medium text-zinc-300 mb-1.5">Confirmer le mot de passe *</label>
              <div className="relative">
                <input
                  id="signup-pw2"
                  type={showPw2 ? 'text' : 'password'}
                  maxLength={128}
                  required
                  value={password2}
                  onChange={(e) => setPassword2(e.target.value)}
                  placeholder="Saisissez à nouveau votre mot de passe"
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-lg bg-[#0d0d14] border border-white/12 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPw2((s) => !s)}
                  aria-label="Afficher ou masquer la confirmation"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white text-xs"
                >
                  {showPw2 ? '🙈' : '👁'}
                </button>
              </div>
              {password2 && (
                <p className={`mt-1 text-[11px] ${password === password2 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {password === password2 ? '✓ Les mots de passe correspondent' : 'Les mots de passe ne correspondent pas.'}
                </p>
              )}
            </div>

            {/* Forfait */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-zinc-300">Choisissez votre forfait *</span>
                <span className="text-[11px] text-zinc-400">Sans engagement</span>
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
                    <div className="text-[11px] text-purple-300 font-medium">{p.quality}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Vérification anti-robot */}
            <div className="rounded-xl bg-[#0d0d14] border border-white/10 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-zinc-300">
                <span className="font-semibold text-white">Vérification anti-robot :</span> Combien font{' '}
                <span className="text-purple-300 font-bold">{captcha.a} + {captcha.b}</span> ?
              </div>
              <input
                type="number"
                required
                value={captchaAns}
                onChange={(e) => setCaptchaAns(e.target.value)}
                placeholder="Réponse"
                className="w-28 px-3 py-1.5 rounded-lg bg-[#14141f] border border-white/15 text-sm text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-zinc-300 cursor-pointer select-none pt-1">
              <input
                type="checkbox"
                checked={cgu}
                onChange={(e) => setCgu(e.target.checked)}
                className="mt-0.5 rounded bg-[#0d0d14] border-white/20 text-purple-600 focus:ring-purple-500"
              />
              <span>J'accepte les Conditions Générales d'Utilisation et la Politique de confidentialité *</span>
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
              {loading ? 'Création sécurisée...' : 'Créer mon compte sécurisé'}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-zinc-400">
            Déjà inscrit ?{' '}
            <button type="button" onClick={onGoLogin} className="text-purple-400 hover:text-purple-300 font-medium ml-1">
              Se connecter
            </button>
          </p>
        </div>
      </section>
    </>
  );
}
