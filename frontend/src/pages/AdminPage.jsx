import React, { useState } from 'react';
import { api } from '../api/client.js';

export default function AdminPage({ allMedia, onRefreshCatalog }) {
  const [mediaId, setMediaId] = useState(allMedia[0]?.id || '');
  const [label, setLabel] = useState('Lecteur HD');
  const [lang, setLang] = useState('VOSTFR');
  const [streamType, setStreamType] = useState('mp4');
  const [streamUrl, setStreamUrl] = useState('');
  const [episodeNum, setEpisodeNum] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const selectedMedia = allMedia.find((m) => m.id === mediaId);

  const handleAdd = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      await api.addSource(mediaId, {
        label,
        lang,
        stream_type: streamType,
        stream_url: streamUrl,
        episode_num: episodeNum ? Number(episodeNum) : null
      });
      setStreamUrl('');
      setMessage('Source vidéo ajoutée et enregistrée côté serveur.');
      await onRefreshCatalog();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (sourceId) => {
    try {
      await api.deleteSource(mediaId, sourceId);
      await onRefreshCatalog();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-10 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Panneau Admin · Sources vidéo légales</h1>
        <p className="text-xs sm:text-sm text-zinc-400 mt-1">
          Associez des flux autorisés (`.mp4`, HLS `.m3u8` ou clé YouTube) aux titres du catalogue.
        </p>
      </div>

      <form onSubmit={handleAdd} className="rounded-2xl glass-panel p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-zinc-300 mb-1.5">Titre du catalogue</label>
            <select value={mediaId} onChange={(e) => setMediaId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#0d0d14] border border-white/15 text-sm text-white">
              {allMedia.map((m) => (
                <option key={m.id} value={m.id}>{m.title} ({m.media_type})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-zinc-300 mb-1.5">Libellé du lecteur</label>
            <input type="text" maxLength={60} required value={label} onChange={(e) => setLabel(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#0d0d14] border border-white/15 text-sm text-white" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-zinc-300 mb-1.5">Langue</label>
            <select value={lang} onChange={(e) => setLang(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#0d0d14] border border-white/15 text-sm text-white">
              <option value="VF">VF</option>
              <option value="VOSTFR">VOSTFR</option>
              <option value="VO">VO</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-zinc-300 mb-1.5">Type de flux</label>
            <select value={streamType} onChange={(e) => setStreamType(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#0d0d14] border border-white/15 text-sm text-white">
              <option value="mp4">MP4 direct (HTTPS)</option>
              <option value="hls">HLS .m3u8 (HTTPS)</option>
              <option value="youtube">ID YouTube (Trailer)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-zinc-300 mb-1.5">N° épisode (si série)</label>
            <input type="number" min="1" value={episodeNum} onChange={(e) => setEpisodeNum(e.target.value)} placeholder="Optionnel"
              className="w-full px-3 py-2 rounded-lg bg-[#0d0d14] border border-white/15 text-sm text-white" />
          </div>
        </div>

        <div>
          <label className="block text-xs text-zinc-300 mb-1.5">URL HTTPS du flux ou ID YouTube</label>
          <input type="text" required maxLength={1000} value={streamUrl} onChange={(e) => setStreamUrl(e.target.value)}
            placeholder="https://exemple.com/video.m3u8"
            className="w-full px-3 py-2 rounded-lg bg-[#0d0d14] border border-white/15 text-sm text-white" />
        </div>

        {message && <p className="text-xs text-emerald-400">{message}</p>}
        {error && <p className="text-xs text-rose-400">{error}</p>}

        <button type="submit" className="btn-gradient px-5 py-2.5 rounded-lg text-xs font-semibold text-white">
          Ajouter la source vidéo
        </button>
      </form>

      {selectedMedia && (
        <div className="rounded-2xl glass-panel p-6 space-y-3">
          <h2 className="text-sm font-bold text-white">Sources actuelles pour {selectedMedia.title}</h2>
          {(selectedMedia.sources || []).length === 0 ? (
            <p className="text-xs text-zinc-400">Aucune source configurée.</p>
          ) : (
            selectedMedia.sources.map((src) => (
              <div key={src.id} className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-white/[0.03] border border-white/[0.08] text-xs">
                <div className="min-w-0 safe-wrap">
                  <span className="font-semibold text-white">{src.lang} · {src.label}</span>
                  <span className="text-zinc-400 ml-2">({src.stream_type})</span>
                  {src.episode_num && <span className="text-purple-300 ml-2">Ép. {src.episode_num}</span>}
                </div>
                <button type="button" onClick={() => handleDelete(src.id)} className="text-rose-400 hover:text-rose-300 font-medium">
                  Supprimer
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
