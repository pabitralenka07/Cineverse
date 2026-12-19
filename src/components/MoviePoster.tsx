"use client";

import { Movie } from "@/lib/movies";

interface MoviePosterProps {
  movie: Movie;
  rank?: number;
  compact?: boolean;
  className?: string;
}

export function MoviePoster({ movie, rank, compact = false, className = "" }: MoviePosterProps) {
  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#0b0d14] select-none ${className}`}
    >
      <img
        src={movie.posterUrl}
        alt={movie.title}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />

      {/* Top pills */}
      <div className="relative z-10 flex items-center justify-between p-3">
        {rank !== undefined ? (
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/75 text-xs font-bold text-white ring-1 ring-white/25 backdrop-blur-sm">
            {String(rank).padStart(2, "0")}
          </span>
        ) : (
          <span className="rounded-full bg-black/70 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-white/90 ring-1 ring-white/20 backdrop-blur-sm">
            {movie.certification}
          </span>
        )}

        <span className="inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-0.5 text-[11px] font-semibold text-white ring-1 ring-white/20 backdrop-blur-sm">
          <span className="text-rose-400">★</span>
          {movie.rating.toFixed(1)}
          {!compact && <span className="text-white/60">· {movie.votes}</span>}
        </span>
      </div>

      {/* Bottom typography */}
      <div className="relative z-10 mt-auto flex flex-col justify-end bg-gradient-to-t from-black via-black/75 to-transparent p-3.5 pt-10">
        {!compact && (
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/75">
            {movie.certification} · {movie.genres.join(" / ")}
          </p>
        )}
        <h3
          className={`mt-1 font-display tracking-wide text-white leading-none drop-shadow ${
            compact ? "text-xl" : "text-2xl sm:text-3xl"
          }`}
        >
          {movie.title}
        </h3>
        {!compact && (
          <p className="mt-1 truncate text-xs text-white/75">
            {movie.languages.join(" · ")}
          </p>
        )}
      </div>
    </div>
  );
}
