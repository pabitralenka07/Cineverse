"use client";

import dynamic from "next/dynamic";

export const LazyCinemaHall3D = dynamic(
  () => import("./CinemaHall3D").then((m) => m.CinemaHall3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#090a10]">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-400 border-t-transparent" />
          <p className="text-xs uppercase tracking-[0.2em] text-white/55">
            Initializing 3D Auditorium...
          </p>
        </div>
      </div>
    ),
  }
);
