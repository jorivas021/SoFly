import React from 'react';

export default function PosterCard({ item, onOpen, inList, onToggleList, removable, grid }) {
  return (
    <div className={`group flex-shrink-0 ${grid ? 'w-full' : 'w-[160px] sm:w-[190px]'}`}>
      <div
        onClick={() => onOpen(item)}
        className="relative aspect-[3/4] rounded-xl overflow-hidden bg-[#14141d] border border-white/[0.08] cursor-pointer transition-transform duration-300 hover:-translate-y-1 hover:shadow-2xl"
      >
        <img
          src={item.poster}
          alt={item.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />

        {item.badge && (
          <span
            className={`absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide ${
              item.badge.style === 'red' ? 'bg-[#ef233c] text-white' : 'bg-black/75 text-zinc-100 border border-white/15'
            }`}
          >
            {item.badge.text}
          </span>
        )}

        {onToggleList && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleList(item.id);
            }}
            className={`absolute top-2.5 right-2.5 z-10 rounded-lg border text-[11px] font-semibold backdrop-blur-sm transition-colors ${
              removable
                ? 'px-2.5 py-1 bg-black/75 hover:bg-rose-600/90 border-white/15 text-white'
                : `w-7 h-7 rounded-full flex items-center justify-center ${
                    inList ? 'bg-purple-600 border-purple-400 text-white' : 'bg-black/70 border-white/20 text-white hover:bg-purple-600'
                  }`
            }`}
          >
            {removable ? '✕ Retirer' : inList ? '✓' : '+'}
          </button>
        )}

        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
          <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-wide text-white leading-tight line-clamp-2">
            {item.title}
          </h3>
          <span className="w-7 h-7 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center text-white text-[10px] opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
            ▶
          </span>
        </div>
      </div>
      <p className="mt-2 text-xs text-zinc-400 truncate">
        {item.genre} · {item.media_type === 'tv' ? 'Série' : 'Film'}
      </p>
    </div>
  );
}
