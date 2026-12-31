import React, { useState } from 'react';
import PosterCard from '../components/PosterCard.jsx';
import { PLANS, PRESET_AVATARS, validatePseudo, sanitizeAvatarFile } from '../utils/validators.js';

export default function ProfilePage({ user, watchlistItems, onOpenItem, onToggleList, onUpdateProfile, onGoCatalog }) {
  const [editing, setEditing] = useState(false);
  const [pseudo, setPseudo] = useState(user.pseudo);
  const [avatar, setAvatar] = useState(user.avatar);
  const [error, setError] = useState('');

  const currentPlan = PLANS.find((p) => p.id === user.plan) || PLANS[1];

  const handleSave = async (e) => {
    e.preventDefault();
    const res = validatePseudo(pseudo);
    if (!res.ok) return setError(res.error);
    setError('');
    try {
      await onUpdateProfile({ pseudo: res.value, avatar });
      setEditing(false);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await sanitizeAvatarFile(file);
    if (!res.ok) return setError(res.error);
    setError('');
    setAvatar(res.dataUrl);
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-8 py-8 space-y-8">
      <section className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#12121a]">
        <img src="/assets/hero.jpg" alt="" className="absolute inset-0 w-full h-full object-cover object-right opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0d0d14] via-[#0d0d14]/85 to-transparent" />
        <div className="relative p-6 sm:p-9">
          <p className="text-[11px] font-bold tracking-[0.18em] uppercase text-purple-300/80 mb-2">VOTRE ESPACE SOFLY</p>
          <h1 className="text-2xl sm:text-4xl font-black text-white safe-wrap">Bienvenue, {user.prenom} {user.nom}</h1>
          <p className="text-xs sm:text-sm text-zinc-300 mt-1">Vos histoires, vos envies et votre progression synchronisée.</p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <aside className="lg:col-span-4 xl:col-span-3 rounded-2xl glass-panel p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">Informations du compte</h2>
            <button type="button" onClick={() => setEditing((v) => !v)} className="text-xs text-purple-400 hover:text-purple-300">
              {editing ? 'Annuler' : 'Modifier'}
            </button>
          </div>

          {editing ? (
            <form onSubmit={handleSave} className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <img src={avatar} alt="" className="w-12 h-12 rounded-full object-cover border-2 border-purple-500" />
                {PRESET_AVATARS.map((av) => (
                  <button key={av.id} type="button" onClick={() => setAvatar(av.src)} className="w-8 h-8 rounded-full overflow-hidden border border-white/20">
                    <img src={av.src} alt={av.label} className="w-full h-full object-cover" />
                  </button>
                ))}
                <label className="cursor-pointer px-2.5 py-1 rounded bg-white/10 text-[11px] text-white">
                  Import
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFile} className="sr-only" />
                </label>
              </div>
              <input type="text" maxLength={20} value={pseudo} onChange={(e) => setPseudo(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0d0d14] border border-white/15 text-sm text-white" />
              {error && <p className="text-xs text-rose-400">{error}</p>}
              <button type="submit" className="btn-gradient w-full py-2 rounded-lg text-xs font-semibold text-white">Enregistrer</button>
            </form>
          ) : (
            <div className="flex items-center gap-3 pb-4 border-b border-white/[0.08]">
              <img src={user.avatar} alt={user.prenom} className="w-12 h-12 rounded-full object-cover border-2 border-purple-500/50" />
              <div className="min-w-0">
                <div className="text-sm font-bold text-white safe-wrap">{user.prenom} {user.nom}</div>
                <div className="text-xs text-purple-300 truncate">@{user.pseudo}</div>
              </div>
            </div>
          )}

          <div className="space-y-3 text-sm pb-4 border-b border-white/[0.08]">
            <div>
              <div className="text-[11px] text-zinc-400">E-mail</div>
              <div className="font-medium text-white safe-wrap">{user.email}</div>
            </div>
            <div>
              <div className="text-[11px] text-zinc-400">Date de naissance</div>
              <div className="font-medium text-white">{user.dob}</div>
            </div>
          </div>

          <div className="rounded-xl p-3.5 bg-purple-950/25 border border-purple-500/40 flex items-center justify-between">
            <span className="text-xs font-bold text-white">Forfait {currentPlan.name}</span>
            <span className="px-2 py-0.5 rounded bg-purple-500/20 text-[10px] font-semibold text-purple-200">{currentPlan.quality}</span>
          </div>
        </aside>

        <div className="lg:col-span-8 xl:col-span-9 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-white">Ma liste à voir</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-white/[0.07] text-xs text-zinc-300">{watchlistItems.length}</span>
            </div>
            <button type="button" onClick={onGoCatalog} className="px-3.5 py-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs text-zinc-200">
              + Explorer le catalogue
            </button>
          </div>

          {watchlistItems.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {watchlistItems.map((item) => (
                <PosterCard key={item.id} item={item} grid removable inList onOpen={(i) => onOpenItem(i, false)} onToggleList={onToggleList} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl glass-panel p-10 text-center text-sm text-zinc-400">
              Votre liste est vide pour le moment.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
