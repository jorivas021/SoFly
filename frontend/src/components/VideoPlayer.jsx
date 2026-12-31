import React, { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';

export default function VideoPlayer({ item, initialEpisode = 1, savedPosition = 0, onSaveProgress, onClose }) {
  const videoRef = useRef(null);
  const sources = Array.isArray(item.sources) ? item.sources : [];

  // Build episode list if series
  const episodes = [];
  if (item.media_type === 'tv') {
    const epMap = new Map();
    sources.forEach((s) => {
      if (s.episode_num && !epMap.has(s.episode_num)) {
        epMap.set(s.episode_num, {
          num: s.episode_num,
          title: s.episode_title || `Épisode ${s.episode_num}`,
          duration: s.episode_duration || ''
        });
      }
    });
    episodes.push(...Array.from(epMap.values()).sort((a, b) => a.num - b.num));
  }

  const [episodeNum, setEpisodeNum] = useState(initialEpisode);
  const episodeSources = item.media_type === 'tv'
    ? sources.filter((s) => s.episode_num === episodeNum || s.episode_num === null)
    : sources;

  const [activeSourceId, setActiveSourceId] = useState(episodeSources[0]?.id || sources[0]?.id || null);
  const activeSource = episodeSources.find((s) => s.id === activeSourceId) || episodeSources[0] || sources[0];

  useEffect(() => {
    if (episodeSources.length && !episodeSources.some((s) => s.id === activeSourceId)) {
      setActiveSourceId(episodeSources[0].id);
    }
  }, [episodeNum]);

  // Attach HLS or MP4 stream
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !activeSource || activeSource.stream_type === 'youtube') return undefined;

    let hls = null;
    if (activeSource.stream_type === 'hls' && Hls.isSupported()) {
      hls = new Hls();
      hls.loadSource(activeSource.stream_url);
      hls.attachMedia(video);
    } else {
      video.src = activeSource.stream_url;
    }

    const handleLoaded = () => {
      if (savedPosition > 5 && episodeNum === initialEpisode && video.duration > savedPosition + 5) {
        video.currentTime = savedPosition;
      }
    };
    video.addEventListener('loadedmetadata', handleLoaded);

    return () => {
      video.removeEventListener('loadedmetadata', handleLoaded);
      if (hls) hls.destroy();
    };
  }, [activeSource?.id, episodeNum]);

  // Periodically save playback progress
  const lastSaveRef = useRef(0);
  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || !onSaveProgress) return;
    const now = Date.now();
    if (now - lastSaveRef.current > 8000) {
      lastSaveRef.current = now;
      onSaveProgress(item.id, {
        episode_num: episodeNum,
        position_seconds: Math.floor(video.currentTime),
        duration_seconds: Math.floor(video.duration || 0)
      });
    }
  };

  const handleEnded = () => {
    if (item.media_type === 'tv' && episodes.some((e) => e.num === episodeNum + 1)) {
      setEpisodeNum((n) => n + 1);
    }
  };

  if (!activeSource) {
    return (
      <div className="p-8 text-center bg-black/80 text-zinc-400 text-sm">
        Aucune source vidéo configurée pour ce titre. Un administrateur peut en ajouter dans le panneau Admin.
      </div>
    );
  }

  return (
    <div className="bg-[#07070b] border-b border-white/10">
      <div className="relative w-full aspect-video bg-black">
        {activeSource.stream_type === 'youtube' ? (
          <iframe
            className="w-full h-full"
            src={`https://www.youtube.com/embed/${activeSource.stream_url}?autoplay=1&rel=0`}
            title={item.title}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <video
            ref={videoRef}
            controls
            autoPlay
            playsInline
            onTimeUpdate={handleTimeUpdate}
            onEnded={handleEnded}
            className="w-full h-full bg-black"
          >
            {activeSource.subtitle_url && (
              <track kind="subtitles" src={activeSource.subtitle_url} srcLang="fr" label="Français" default />
            )}
          </video>
        )}
      </div>

      {/* Multi-source & Episode switcher bar (Anime-Sama style) */}
      <div className="p-4 flex flex-wrap items-center justify-between gap-3 bg-[#0f0f17] border-t border-white/[0.08]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mr-1">Sources :</span>
          {episodeSources.map((src) => (
            <button
              key={src.id}
              type="button"
              onClick={() => setActiveSourceId(src.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                src.id === activeSource.id
                  ? 'bg-purple-600 border-purple-400 text-white'
                  : 'bg-white/[0.05] border-white/10 text-zinc-300 hover:bg-white/[0.1]'
              }`}
            >
              {src.lang} · {src.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {episodes.length > 0 && (
            <select
              value={episodeNum}
              onChange={(e) => setEpisodeNum(Number(e.target.value))}
              className="bg-[#161622] border border-white/15 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-purple-500"
            >
              {episodes.map((ep) => (
                <option key={ep.num} value={ep.num}>
                  Ép. {ep.num} · {ep.title}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-white"
          >
            Fermer lecteur
          </button>
        </div>
      </div>
    </div>
  );
}
