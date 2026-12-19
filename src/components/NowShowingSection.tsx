"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { LANGUAGES, Language, MOVIES, Movie } from "@/lib/movies";
import { useBookingStore } from "@/store/useBookingStore";

/** Gentle circular arc matching now-showing.png so outer cards drop subtly without clipping */
const WHEEL_RADIUS = 3200;
const CARD_ANGLE_STEP = 4.65; // degrees between cards (~260px arc chord for 224px cards)

function wrapIndexOffset(diff: number, total: number): number {
  let d = ((diff % total) + total) % total;
  if (d > total / 2) d -= total;
  return d;
}

export function NowShowingSection() {
  const city = useBookingStore((s) => s.city);
  const [selectedLang, setSelectedLang] = useState<"All" | Language>("All");
  const [showAllGrid, setShowAllGrid] = useState(false);

  const filteredMovies = useMemo(() => {
    return selectedLang === "All"
      ? MOVIES
      : MOVIES.filter((m) => m.languages.includes(selectedLang));
  }, [selectedLang]);

  const [spinPos, setSpinPos] = useState(0);
  const spinPosRef = useRef(0);
  const velocityRef = useRef(0);
  const isHoveredRef = useRef(false);
  const isDraggingRef = useRef(false);
  const lastXRef = useRef(0);
  const dragMovedRef = useRef(0);

  useEffect(() => {
    spinPosRef.current = 0;
    velocityRef.current = 0;
    setSpinPos(0);
  }, [selectedLang]);

  useEffect(() => {
    if (showAllGrid || filteredMovies.length <= 1) return;
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      if (!isDraggingRef.current) {
        if (Math.abs(velocityRef.current) > 0.02) {
          spinPosRef.current += velocityRef.current * dt;
          velocityRef.current *= Math.pow(0.08, dt);
        } else {
          velocityRef.current = 0;
          if (!isHoveredRef.current) {
            spinPosRef.current += dt * 0.22;
          }
        }
        setSpinPos(spinPosRef.current);
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [filteredMovies.length, showAllGrid]);

  const activeCenterIndex = useMemo(() => {
    const n = filteredMovies.length;
    if (n === 0) return 0;
    return ((Math.round(spinPos) % n) + n) % n;
  }, [spinPos, filteredMovies.length]);

  const renderCardInner = (movie: Movie, rankNum: number, isCenter: boolean) => (
    <div
      className={`group relative flex h-[340px] w-[224px] flex-col justify-between overflow-hidden rounded-2xl bg-[#0d0f17] shadow-2xl transition-shadow ${
        isCenter
          ? "ring-2 ring-white/95 shadow-[0_20px_50px_rgba(0,0,0,0.85)]"
          : "ring-1 ring-white/15"
      }`}
    >
      <img
        src={movie.posterUrl}
        alt={movie.title}
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />

      {/* Top badges */}
      <div className="relative z-10 flex items-center justify-between p-3">
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/75 text-xs font-bold text-white ring-1 ring-white/25 backdrop-blur-sm">
          {String(rankNum).padStart(2, "0")}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-0.5 text-[11px] font-semibold text-white ring-1 ring-white/20 backdrop-blur-sm">
          <span className="text-rose-400">★</span>
          {movie.rating.toFixed(1)}
          <span className="text-white/60">· {movie.votes}</span>
        </span>
      </div>

      {/* Bottom metadata + inside-card yellow CTA button */}
      <div className="relative z-10 mt-auto bg-gradient-to-t from-black via-black/85 to-transparent p-3.5 pt-12">
        <p className="truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-white/75">
          <span className="mr-1.5 rounded bg-white/15 px-1.5 py-0.5 text-[9px] text-white">
            {movie.certification}
          </span>
          {movie.genres.join(" / ")}
        </p>
        <h3 className="mt-1 truncate font-display text-2xl tracking-wide text-white leading-none">
          {movie.title}
        </h3>
        <p className="mt-1 truncate text-[11px] text-white/65">
          {movie.languages.join(" · ")}
        </p>

        <Link
          href={`/movie/${movie.id}`}
          onClick={(e) => {
            if (dragMovedRef.current > 8) e.preventDefault();
          }}
          className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#f5b82e] px-4 py-2 text-xs font-bold text-black hover:bg-[#f7c654] transition-colors"
        >
          Book tickets
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );

  // Positive startOffset in [40, 620] along the 2721px concentric arc so text always fills the screen
  const marqueeOffset = 40 + (((spinPos * 80) % 560) + 560) % 560;

  return (
    <section id="now-showing" className="relative overflow-hidden bg-[#07080d] pt-14 pb-16">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Now showing in {city}
            </h2>
            <p className="mt-1 text-sm text-white/55">
              Book tickets for movies running in theatres near you
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAllGrid((v) => !v)}
            className="inline-flex items-center gap-1 text-sm font-medium text-[#f5b82e] hover:text-[#f7c654]"
          >
            {showAllGrid ? "Back to wheel" : `See all (${MOVIES.length})`}
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          {LANGUAGES.map((lang) => {
            const active = selectedLang === lang;
            return (
              <button
                key={lang}
                type="button"
                onClick={() => setSelectedLang(lang)}
                className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#f5b82e] text-black font-semibold"
                    : "border border-white/15 bg-white/[0.03] text-white/75 hover:border-white/30 hover:text-white"
                }`}
              >
                {lang}
              </button>
            );
          })}
        </div>
      </div>

      {showAllGrid ? (
        <div className="mx-auto mt-8 grid max-w-[1400px] grid-cols-2 gap-6 px-4 sm:grid-cols-3 lg:grid-cols-5 sm:px-8">
          {filteredMovies.map((movie, idx) => (
            <div key={movie.id} className="flex justify-center">
              {renderCardInner(movie, idx + 1, false)}
            </div>
          ))}
        </div>
      ) : (
        <div
          className="relative mt-8 h-[520px] w-full cursor-grab active:cursor-grabbing select-none"
          onMouseEnter={() => {
            isHoveredRef.current = true;
          }}
          onMouseLeave={() => {
            isHoveredRef.current = false;
            isDraggingRef.current = false;
          }}
          onPointerDown={(e) => {
            isDraggingRef.current = true;
            lastXRef.current = e.clientX;
            dragMovedRef.current = 0;
          }}
          onPointerMove={(e) => {
            if (!isDraggingRef.current) return;
            const dx = e.clientX - lastXRef.current;
            lastXRef.current = e.clientX;
            dragMovedRef.current += Math.abs(dx);
            const delta = -dx / 250;
            spinPosRef.current += delta;
            velocityRef.current = delta * 36;
            setSpinPos(spinPosRef.current);
          }}
          onPointerUp={() => {
            isDraggingRef.current = false;
          }}
        >
          {/* Arched Wheel of Cards */}
          <div className="relative h-[400px] w-full">
            {filteredMovies.map((movie, idx) => {
              const offset = wrapIndexOffset(idx - spinPos, filteredMovies.length);
              if (Math.abs(offset) > 3.6) return null;

              const angleDeg = offset * CARD_ANGLE_STEP;
              const angleRad = (angleDeg * Math.PI) / 180;
              const tx = Math.sin(angleRad) * WHEEL_RADIUS;
              const ty = (1 - Math.cos(angleRad)) * WHEEL_RADIUS;
              const isCenter = idx === activeCenterIndex && Math.abs(offset) < 0.5;
              const zIndex = 20 - Math.round(Math.abs(offset) * 3);

              return (
                <div
                  key={movie.id}
                  style={{
                    zIndex,
                    transform: `translate(-50%, 0) translate3d(${tx}px, ${ty}px, 0) rotate(${angleDeg}deg)`,
                  }}
                  className="absolute left-1/2 top-2 will-change-transform"
                >
                  {renderCardInner(movie, idx + 1, isCenter)}
                </div>
              );
            })}
          </div>

          {/* Curved Circular Arc Marquee Ribbon locked 1:1 with the card wheel */}
          <svg
            viewBox="0 0 1440 520"
            className="pointer-events-none absolute left-1/2 top-0 h-[520px] w-[1440px] -translate-x-1/2 overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <path
                id="cineverse-arc-marquee"
                d="M -600 670.94 A 3200 3200 0 0 1 2040 670.94"
              />
            </defs>
            <text
              className="font-display text-[26px] tracking-[0.06em]"
              fill="#ffffff"
            >
              <textPath
                href="#cineverse-arc-marquee"
                startOffset={marqueeOffset}
              >
                {[0, 1, 2, 3, 4, 5].map((rep) => (
                  <tspan key={rep}>
                    <tspan fill="#ffffff">Your seat is </tspan>
                    <tspan fill="#f5b82e">waiting. </tspan>
                    <tspan fill="#fb7185">✦ </tspan>
                    <tspan fill="#ffffff">Lights down. </tspan>
                    <tspan fill="#f5b82e">Phones off. </tspan>
                    <tspan fill="#fb7185">✦ </tspan>
                    <tspan fill="#ffffff">Every format. IMAX · 4DX · Atmos. </tspan>
                    <tspan fill="#fb7185">✦ </tspan>
                  </tspan>
                ))}
              </textPath>
            </text>
          </svg>

          <p className="pointer-events-none absolute inset-x-0 top-[465px] text-center text-[10px] font-medium uppercase tracking-[0.3em] text-white/45">
            Drag to spin · Hover to pause
          </p>
        </div>
      )}
    </section>
  );
}
