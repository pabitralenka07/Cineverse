"use client";

import dynamic from "next/dynamic";

export const LazyPanoramaHero = dynamic(
  () => import("./PanoramaHero").then((m) => m.PanoramaHero),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[78vh] min-h-[540px] w-full items-center justify-center bg-[#06070c]">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#f5b82e] border-t-transparent" />
          <p className="text-xs uppercase tracking-[0.25em] text-white/55">
            Loading 3D Panorama...
          </p>
        </div>
      </div>
    ),
  }
);
