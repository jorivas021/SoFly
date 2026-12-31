import React from 'react';

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/[0.06] bg-[#09090d]/90 py-5 px-4 sm:px-8 mt-auto">
      <div className="max-w-[1380px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
        <span>© SoFly · Architecture Full-Stack Zero-Trust</span>
        <span>Flux démo : Creative Commons / Blender Open Movies & TMDB Proxy</span>
      </div>
    </footer>
  );
}
