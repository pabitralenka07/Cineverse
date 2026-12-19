"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { MapPin, Search, Ticket, User, X } from "lucide-react";
import { CITIES, MOVIES, City } from "@/lib/movies";
import { useBookingStore } from "@/store/useBookingStore";

export function Navbar() {
  const city = useBookingStore((s) => s.city);
  const setCity = useBookingStore((s) => s.setCity);
  const ticketsCount = useBookingStore((s) => s.tickets.length);
  const userSignedIn = useBookingStore((s) => s.userSignedIn);
  const userName = useBookingStore((s) => s.userName);
  const toggleSignIn = useBookingStore((s) => s.toggleSignIn);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  const results = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return MOVIES.slice(0, 6);
    return MOVIES.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.languages.some((l) => l.toLowerCase().includes(q)) ||
        m.cast.some((c) => c.toLowerCase().includes(q)) ||
        m.director.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-[#07080d]/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-3 px-4 sm:px-8">
        <div className="flex items-center gap-7">
          <Link href="/" className="flex items-center gap-2.5 group">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f5b82e] text-black shadow-lg shadow-[#f5b82e]/20 transition-transform group-hover:scale-105">
              <Ticket className="h-4 w-4 stroke-[2.5]" />
            </span>
            <span className="font-display text-2xl tracking-wider text-white">
              CINEVERSE
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-[13px] text-white/75">
            <Link href="/#now-showing" className="text-white font-medium hover:text-[#f5b82e] transition-colors">
              Movies
            </Link>
            <Link href="/book/jailer-2/satyam-1110-2d" className="text-[#f5b82e] font-medium hover:text-[#f7c654] transition-colors">
              3D Seats
            </Link>
            <Link href="/#now-showing" className="hover:text-white transition-colors">
              IMAX &amp; 4DX
            </Link>
            <Link href="/tickets" className="hover:text-white transition-colors">
              My tickets
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Desktop Search Trigger */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="hidden sm:flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-xs text-white/60 hover:border-white/30 hover:text-white transition-colors w-52 lg:w-64"
          >
            <Search className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Search movies, theatres...</span>
          </button>

          {/* Mobile Search Trigger */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search movies"
            className="flex sm:hidden h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80"
          >
            <Search className="h-4 w-4" />
          </button>

          {/* My Tickets */}
          <Link
            href="/tickets"
            className="relative flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3.5 text-xs font-medium text-white hover:border-white/30 transition-colors"
          >
            <Ticket className="h-3.5 w-3.5 text-white/80" />
            <span className="hidden sm:inline">My tickets</span>
            {ticketsCount > 0 && (
              <span className="inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-[#f5b82e] px-1 text-[10px] font-bold text-black">
                {ticketsCount}
              </span>
            )}
          </Link>

          {/* City Selector */}
          <div className="relative flex items-center">
            <MapPin className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#f5b82e]" />
            <select
              aria-label="Select city"
              value={city}
              onChange={(e) => setCity(e.target.value as City)}
              className="h-9 appearance-none rounded-full border border-white/15 bg-white/[0.06] pl-8 pr-6 text-xs font-medium text-white outline-none hover:border-white/30 focus:border-[#f5b82e]"
            >
              {CITIES.map((c) => (
                <option key={c} value={c} className="bg-[#0f1118] text-white">
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Demo Sign In */}
          <button
            type="button"
            onClick={toggleSignIn}
            className="flex h-9 items-center gap-1.5 rounded-full bg-[#f5b82e] px-4 text-xs font-semibold text-black hover:bg-[#f7c654] transition-colors"
          >
            <User className="h-3.5 w-3.5 sm:hidden" />
            <span className="hidden sm:inline">
              {userSignedIn ? userName : "Sign in"}
            </span>
          </button>
        </div>
      </div>

      {/* Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 p-4 pt-20 backdrop-blur-sm"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/15 bg-[#0f1118] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
              <Search className="h-4 w-4 text-white/50" />
              <input
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title, actor, director, or language..."
                className="w-full bg-transparent text-sm text-white placeholder-white/40 outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded-full p-1 text-white/60 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-white/5">
              {results.length === 0 ? (
                <p className="p-6 text-center text-sm text-white/50">
                  No matching movies found.
                </p>
              ) : (
                results.map((movie) => (
                  <Link
                    key={movie.id}
                    href={`/movie/${movie.id}`}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors"
                  >
                    <img
                      src={movie.posterUrl}
                      alt={movie.title}
                      className="h-12 w-8 rounded object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white truncate">{movie.title}</p>
                      <p className="text-xs text-white/55 truncate">
                        {movie.primaryLanguage} · {movie.genres.join(", ")} · {movie.director}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#f5b82e]/15 px-2.5 py-1 text-xs font-semibold text-[#f5b82e]">
                      ★ {movie.rating.toFixed(1)}
                    </span>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
