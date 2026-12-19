"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  Film,
  MapPin,
  Pause,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Movie } from "@/lib/movies";
import { getDayOptions, getShowsForMovie } from "@/lib/showtimes";
import { useBookingStore } from "@/store/useBookingStore";
import { MoviePoster } from "./MoviePoster";

interface MovieDetailClientProps {
  movie: Movie;
}

export function MovieDetailClient({ movie }: MovieDetailClientProps) {
  const city = useBookingStore((s) => s.city);
  const selectedDayKey = useBookingStore((s) => s.selectedDayKey);
  const setSelectedDayKey = useBookingStore((s) => s.setSelectedDayKey);

  const videoRef = useRef<HTMLVideoElement>(null);
  const [soundOn, setSoundOn] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(30);
  const [formatFilter, setFormatFilter] = useState<string>("All");

  const dayOptions = useMemo(() => getDayOptions(), []);
  const theatres = useMemo(
    () => getShowsForMovie(movie, city, selectedDayKey),
    [movie, city, selectedDayKey]
  );

  const togglePlayback = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      void v.play();
      setIsPlaying(true);
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  const toggleSound = () => {
    const v = videoRef.current;
    const next = !soundOn;
    if (v) {
      v.muted = !next;
      if (next && v.paused) {
        void v.play();
        setIsPlaying(true);
      }
    }
    setSoundOn(next);
  };

  const formatSec = (s: number) => `00:${String(Math.floor(s)).padStart(2, "0")}`;

  const occupancyBadge = (occ: number) => {
    if (occ > 0.72) return "border-amber-400/50 text-amber-300 hover:bg-amber-400/15";
    return "border-emerald-400/45 text-emerald-300 hover:bg-emerald-400/15";
  };

  return (
    <main className="min-h-screen bg-[#07080d]">
      {/* Full-bleed Trailer-First Hero (30s MP4 Trailer) */}
      <section className="relative h-[80vh] min-h-[540px] w-full overflow-hidden bg-black">
        <video
          ref={videoRef}
          src={movie.trailerUrl}
          poster={movie.posterUrl}
          autoPlay
          loop
          muted={!soundOn}
          playsInline
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => {
            if (e.currentTarget.duration > 0) setDuration(e.currentTarget.duration);
          }}
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07080d] via-[#07080d]/25 to-black/55" />

        {/* Back button & Live 30s badge */}
        <div className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-4 pt-6 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/55 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-md hover:bg-black/80"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All movies
          </Link>

          <span className="rounded-full border border-white/15 bg-black/60 px-3 py-1 font-mono text-[11px] text-white/80 backdrop-blur-md">
            {formatSec(currentTime)} / {formatSec(duration)}
          </span>
        </div>

        {/* Bottom Trailer Overlay */}
        <div className="absolute inset-x-0 bottom-0 z-10 mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 pb-8 sm:flex-row sm:items-end sm:px-6">
          <div className="flex items-end gap-4 sm:gap-5">
            <MoviePoster
              movie={movie}
              compact
              className="hidden sm:flex h-40 w-28 shrink-0 shadow-2xl"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-white/80">
                <span className="font-semibold uppercase tracking-[0.2em] text-rose-400">
                  Official 30s Trailer
                </span>
                <span className="rounded bg-white/15 px-2 py-0.5 font-semibold text-white">
                  {movie.certification}
                </span>
                <span>{movie.languages.slice(0, 3).join(" · ")}</span>
                <span>· {movie.runtime}</span>
              </div>

              <h1 className="mt-2 font-display text-5xl sm:text-7xl tracking-wide text-white leading-none">
                {movie.title}
              </h1>

              <p className="mt-2 text-xs sm:text-sm text-white/75">
                <span className="font-semibold text-rose-400">★ {movie.rating.toFixed(1)}</span>{" "}
                | {movie.genres.join(" · ")} | {movie.cast.slice(0, 3).join(", ")} · Dir.{" "}
                {movie.director}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={togglePlayback}
              aria-label={isPlaying ? "Pause trailer" : "Play trailer"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/65 text-white backdrop-blur-md hover:bg-black/85"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
            </button>

            <button
              type="button"
              onClick={toggleSound}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/65 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-black/85"
            >
              {soundOn ? (
                <>
                  <Volume2 className="h-4 w-4 text-[#f5b82e]" />
                  Sound on
                </>
              ) : (
                <>
                  <VolumeX className="h-4 w-4 text-white/70" />
                  Sound off
                </>
              )}
            </button>

            {theatres[0]?.shows[0] && (
              <Link
                href={`/book/${movie.id}/${theatres[0].shows[0].id}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#f5b82e] px-5 py-2.5 text-xs font-bold text-black shadow-lg shadow-[#f5b82e]/25 hover:bg-[#f7c654] transition-colors"
              >
                Pick 3D seats
              </Link>
            )}

            <a
              href="#showtimes"
              className="inline-flex items-center gap-2 rounded-full bg-rose-500 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-rose-500/30 hover:bg-rose-400 transition-colors"
            >
              Showtimes
              <ArrowDown className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Trailer Progress Bar */}
        <div className="absolute inset-x-0 bottom-0 z-20 h-1 bg-white/10">
          <div
            className="h-full bg-rose-500 transition-[width] duration-150"
            style={{ width: `${Math.min(100, (currentTime / Math.max(duration, 1)) * 100)}%` }}
          />
        </div>
      </section>

      {/* Details & Showtimes Board */}
      <section id="showtimes" className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-white/10 bg-[#0d0f17] p-5 sm:p-6">
          <p className="text-sm leading-relaxed text-white/75">{movie.synopsis}</p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs text-white/60">
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
              Director: <strong className="text-white">{movie.director}</strong>
            </span>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
              Cast: <strong className="text-white">{movie.cast.join(", ")}</strong>
            </span>
          </div>
        </div>

        {/* Date & Format Filter Bar */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {dayOptions.map((day) => {
              const active = day.key === selectedDayKey;
              return (
                <button
                  key={day.key}
                  type="button"
                  onClick={() => setSelectedDayKey(day.key)}
                  className={`rounded-xl border px-4 py-2 text-left transition-colors ${
                    active
                      ? "border-[#f5b82e] bg-[#f5b82e] text-black"
                      : "border-white/10 bg-[#0d0f17] text-white/80 hover:border-white/30"
                  }`}
                >
                  <p className="text-xs font-bold">{day.label}</p>
                  <p className={`text-[11px] ${active ? "text-black/75" : "text-white/50"}`}>
                    {day.sub}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {["All", ...movie.formats].map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setFormatFilter(fmt)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  formatFilter === fmt
                    ? "bg-white text-black"
                    : "border border-white/15 text-white/70 hover:text-white"
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>
        </div>

        {/* Theatre Board */}
        <div className="mt-6 space-y-4">
          {theatres.map((theatre) => {
            const visibleShows =
              formatFilter === "All"
                ? theatre.shows
                : theatre.shows.filter((s) => s.format === formatFilter);
            if (visibleShows.length === 0) return null;

            return (
              <div
                key={theatre.theatreId}
                className="rounded-2xl border border-white/10 bg-[#0d0f17] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-base sm:text-lg font-bold text-white">
                        {theatre.name}
                      </h3>
                      {theatre.smartPick && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#f5b82e]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#f5b82e]">
                          <Sparkles className="h-3 w-3" />
                          {theatre.smartPick}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-white/55">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {theatre.area}, {city} · {theatre.distanceKm} km
                      </span>
                      <span>· {theatre.amenities.join(" · ")}</span>
                    </p>
                  </div>
                </div>

                {/* Timeline Showtimes */}
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {visibleShows.map((show) => (
                    <Link
                      key={show.id}
                      href={`/book/${movie.id}/${show.id}`}
                      className={`group rounded-xl border bg-black/30 px-4 py-2.5 text-center transition-colors ${occupancyBadge(
                        show.occupancy
                      )}`}
                    >
                      <p className="text-sm font-bold">{show.time}</p>
                      <p className="mt-0.5 flex items-center justify-center gap-1 text-[10px] text-white/60">
                        <Film className="h-2.5 w-2.5" />
                        {show.format} · {show.language}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
