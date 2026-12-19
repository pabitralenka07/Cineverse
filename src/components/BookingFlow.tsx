"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Box,
  CheckCircle2,
  Eye,
  Grid2x2,
  Lightbulb,
  Minus,
  Plus,
  Popcorn,
  ShieldCheck,
  Sparkles,
  Ticket,
} from "lucide-react";
import { Movie } from "@/lib/movies";
import { Showtime, TheatreShowings } from "@/lib/showtimes";
import {
  SEAT_CATEGORIES,
  Seat,
  SeatCategoryId,
  findBestSeats,
  generateAuditorium,
  toggleSeatWithCoupleRule,
} from "@/lib/seatEngine";
import { CameraPresetId } from "@/lib/cameraMath";
import { SNACKS } from "@/lib/snacks";
import { BookedTicket, useBookingStore } from "@/store/useBookingStore";
import { LazyCinemaHall3D } from "./three/LazyCinemaHall3D";
import { SeatMap2D } from "./SeatMap2D";
import { QrTicketCard } from "./QrTicketCard";

interface BookingFlowProps {
  movie: Movie;
  theatre: TheatreShowings;
  show: Showtime;
  dayLabel: string;
}

type BookingStep = "seats" | "snacks" | "review" | "ticket";

const PRESET_LABELS: Array<{ id: Exclude<CameraPresetId, "seat">; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "stage", label: "From stage" },
  { id: "balcony", label: "Balcony" },
  { id: "birdseye", label: "Bird's eye" },
  { id: "tour", label: "▶ Tour" },
];

export function BookingFlow({ movie, theatre, show, dayLabel }: BookingFlowProps) {
  const city = useBookingStore((s) => s.city);
  const hdMode = useBookingStore((s) => s.hdMode);
  const setHdMode = useBookingStore((s) => s.setHdMode);
  const houseLights = useBookingStore((s) => s.houseLights);
  const setHouseLights = useBookingStore((s) => s.setHouseLights);
  const addTicket = useBookingStore((s) => s.addTicket);

  const layout = useMemo(
    () => generateAuditorium(`${movie.id}|${theatre.theatreId}|${show.id}`, show.occupancy),
    [movie.id, theatre.theatreId, show.id, show.occupancy]
  );

  const [step, setStep] = useState<BookingStep>("seats");
  const [viewMode, setViewMode] = useState<"3d" | "2d">("3d");
  const [preset, setPreset] = useState<CameraPresetId>("overview");
  const [selectedSeatIds, setSelectedSeatIds] = useState<string[]>([]);
  const [hoveredSeat, setHoveredSeat] = useState<Seat | null>(null);
  const [quantity, setQuantity] = useState(2);
  const [activeCategory, setActiveCategory] = useState<SeatCategoryId | null>(null);
  const [snackCart, setSnackCart] = useState<Record<string, number>>({});
  const [issuedTicket, setIssuedTicket] = useState<BookedTicket | null>(null);

  const selectedSeats = useMemo(
    () =>
      selectedSeatIds
        .map((id) => layout.seatsById[id])
        .filter((s): s is Seat => Boolean(s)),
    [selectedSeatIds, layout.seatsById]
  );

  const previewSeat = selectedSeats[0] ?? null;

  const seatSubtotal = useMemo(
    () => selectedSeats.reduce((sum, s) => sum + s.price, 0),
    [selectedSeats]
  );

  const snackSubtotal = useMemo(
    () =>
      SNACKS.reduce(
        (sum, item) => sum + (snackCart[item.id] ?? 0) * item.price,
        0
      ),
    [snackCart]
  );

  const convenienceFee = selectedSeats.length > 0 ? Math.round(seatSubtotal * 0.08 + 25) : 0;
  const grandTotal = seatSubtotal + snackSubtotal + convenienceFee;

  const handleToggleSeat = useCallback(
    (seatId: string) => {
      setSelectedSeatIds((prev) => toggleSeatWithCoupleRule(layout, prev, seatId));
    },
    [layout]
  );

  const handleBestSeats = useCallback(() => {
    const picks = findBestSeats(layout, quantity, activeCategory);
    if (picks.length > 0) {
      setSelectedSeatIds(picks.map((s) => s.id));
      setPreset("overview");
    }
  }, [layout, quantity, activeCategory]);

  const handleSnackDelta = useCallback((snackId: string, delta: number) => {
    setSnackCart((prev) => {
      const next = Math.max(0, (prev[snackId] ?? 0) + delta);
      if (next === 0) {
        const copy = { ...prev };
        delete copy[snackId];
        return copy;
      }
      return { ...prev, [snackId]: next };
    });
  }, []);

  const handleConfirmPayment = useCallback(() => {
    const ticketId = `CV-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Date.now()
      .toString()
      .slice(-4)}`;

    const snackList = SNACKS.filter((s) => (snackCart[s.id] ?? 0) > 0).map((s) => ({
      name: s.name,
      qty: snackCart[s.id],
      price: s.price,
    }));

    const ticket: BookedTicket = {
      id: ticketId,
      movieId: movie.id,
      movieTitle: movie.title,
      theatreName: `${theatre.name} · ${show.screenName}`,
      city,
      dayLabel,
      showTime: show.time,
      format: show.format,
      language: show.language,
      seats: selectedSeats.map((s) => s.id),
      snacks: snackList,
      totalAmount: grandTotal,
      bookedAt: new Date().toISOString(),
    };

    addTicket(ticket);
    setIssuedTicket(ticket);
    setStep("ticket");
  }, [
    addTicket,
    city,
    dayLabel,
    grandTotal,
    movie.id,
    movie.title,
    selectedSeats,
    show.format,
    show.language,
    show.screenName,
    show.time,
    snackCart,
    theatre.name,
  ]);

  if (step === "ticket" && issuedTicket) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="mb-6 flex items-center gap-3 text-emerald-400">
          <CheckCircle2 className="h-6 w-6" />
          <div>
            <h1 className="font-display text-3xl tracking-wide text-white">
              BOOKING CONFIRMED
            </h1>
            <p className="text-sm text-white/65">
              Your QR pass is saved under My tickets.
            </p>
          </div>
        </div>

        <QrTicketCard ticket={issuedTicket} />

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/tickets"
            className="inline-flex items-center gap-2 rounded-full bg-[#f5b82e] px-6 py-3 text-sm font-bold text-black hover:bg-[#f7c654] transition-colors"
          >
            <Ticket className="h-4 w-4" />
            Open My tickets
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-medium text-white hover:bg-white/10 transition-colors"
          >
            Back to home
          </Link>
        </div>
      </main>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col bg-[#07080d]">
      {/* Sub-header matching seats-3d.png */}
      <div className="border-b border-white/10 bg-[#0b0d14] px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href={`/movie/${movie.id}`}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="font-display text-xl sm:text-2xl tracking-wide text-white leading-none">
                {movie.title}
              </h1>
              <p className="mt-1 text-xs text-white/60">
                {theatre.name} · {dayLabel} · {show.time} · {show.format} · {show.language}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {step !== "seats" && (
              <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-black/40 p-1 text-xs">
                {(["seats", "snacks", "review"] as const).map((s, idx) => (
                  <button
                    key={s}
                    type="button"
                    disabled={selectedSeats.length === 0}
                    onClick={() => setStep(s)}
                    className={`rounded-full px-3 py-1 font-medium capitalize transition-colors ${
                      step === s
                        ? "bg-[#f5b82e] text-black font-semibold"
                        : "text-white/60 hover:text-white disabled:opacity-35"
                    }`}
                  >
                    {idx + 1}. {s}
                  </button>
                ))}
              </div>
            )}
            <span className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-semibold text-white/85">
              {movie.certification}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      {step === "seats" && (
        <div className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 lg:grid-cols-[1fr_360px]">
          {/* 3D / 2D Stage Viewport */}
          <div className="relative h-[56vh] min-h-[420px] lg:h-[calc(100vh-8.2rem)] border-b lg:border-b-0 lg:border-r border-white/10">
            {viewMode === "3d" ? (
              <LazyCinemaHall3D
                movie={movie}
                layout={layout}
                selectedSeatIds={selectedSeatIds}
                preset={preset}
                previewSeat={previewSeat}
                houseLights={houseLights}
                hdMode={hdMode}
                onToggleSeat={handleToggleSeat}
                onHoverSeat={setHoveredSeat}
              />
            ) : (
              <SeatMap2D
                layout={layout}
                selectedSeatIds={selectedSeatIds}
                onToggleSeat={handleToggleSeat}
              />
            )}

            {/* Top Preset Pill Bar */}
            <div className="pointer-events-none absolute inset-x-0 top-4 z-10 flex flex-wrap items-center justify-center gap-2 px-4">
              {viewMode === "3d" && (
                <div className="pointer-events-auto flex flex-wrap items-center gap-1 rounded-full border border-white/15 bg-black/75 p-1 backdrop-blur-md">
                  {PRESET_LABELS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setPreset(item.id)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                        preset === item.id
                          ? "bg-white text-black"
                          : "text-white/75 hover:text-white"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                  {previewSeat && (
                    <button
                      type="button"
                      onClick={() => setPreset("seat")}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                        preset === "seat"
                          ? "bg-teal-400 text-black"
                          : "text-teal-300 hover:bg-teal-400/15"
                      }`}
                    >
                      <Eye className="h-3 w-3" />
                      View from {previewSeat.id}
                    </button>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={() => setViewMode((m) => (m === "3d" ? "2d" : "3d"))}
                className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/80 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md hover:border-[#f5b82e]"
              >
                {viewMode === "3d" ? (
                  <>
                    <Grid2x2 className="h-3.5 w-3.5 text-[#f5b82e]" />
                    2D Map
                  </>
                ) : (
                  <>
                    <Box className="h-3.5 w-3.5 text-[#f5b82e]" />
                    3D Hall
                  </>
                )}
              </button>
            </div>

            {/* Bottom Controls & Hover Tooltip */}
            <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex items-end justify-between px-4">
              <div className="text-[11px] text-white/55 drop-shadow">
                {hoveredSeat ? (
                  <span>
                    <strong className="text-white">{hoveredSeat.id}</strong> ·{" "}
                    {SEAT_CATEGORIES[hoveredSeat.category].label} ·{" "}
                    {hoveredSeat.sold ? (
                      <span className="text-rose-400">Sold</span>
                    ) : (
                      <span className="text-emerald-400">₹{hoveredSeat.price}</span>
                    )}
                    {hoveredSeat.couplePairId && !hoveredSeat.sold && " · Couple Pair"}
                  </span>
                ) : (
                  <span>Drag to orbit · scroll to zoom</span>
                )}
              </div>

              {viewMode === "3d" && (
                <div className="pointer-events-auto flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setHouseLights(!houseLights)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold shadow transition-colors ${
                      houseLights
                        ? "border-[#f5b82e] bg-[#f5b82e] text-black"
                        : "border-white/25 bg-white/95 text-black hover:bg-white"
                    }`}
                  >
                    <Lightbulb className="h-3 w-3" />
                    House lights
                  </button>
                  <button
                    type="button"
                    onClick={() => setHdMode(!hdMode)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold shadow transition-colors ${
                      hdMode
                        ? "border-white bg-white text-black"
                        : "border-white/25 bg-black/75 text-white/75"
                    }`}
                  >
                    HD
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar */}
          <aside className="flex flex-col justify-between bg-[#0d0f17] p-5">
            <div className="space-y-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">
                  Seat Classes
                </p>
                <div className="mt-2.5 space-y-2">
                  {(Object.keys(SEAT_CATEGORIES) as SeatCategoryId[]).map((catId) => {
                    const meta = SEAT_CATEGORIES[catId];
                    const avail = layout.countsByCategory[catId].available;
                    const active = activeCategory === catId;
                    return (
                      <button
                        key={catId}
                        type="button"
                        onClick={() =>
                          setActiveCategory((prev) => (prev === catId ? null : catId))
                        }
                        className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition-colors ${
                          active
                            ? "border-[#f5b82e] bg-[#f5b82e]/10"
                            : "border-white/10 bg-white/[0.03] hover:border-white/25"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className="h-8 w-1 rounded-full"
                            style={{ backgroundColor: meta.color }}
                          />
                          <div>
                            <p className="text-sm font-semibold text-white">{meta.label}</p>
                            <p className="text-[11px] text-white/55">{meta.description}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-white">₹{meta.price}</p>
                          <p className="text-[11px] text-emerald-400">{avail} left</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-white/60">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#3a282a]" /> Booked
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-teal-400" /> Your pick
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#f5b82e]" /> Couple recliners sold in pairs
                  </span>
                </div>
              </div>

              {/* Quick Pick */}
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">
                  Quick Pick
                </p>
                <div className="mt-2 flex items-center gap-2.5">
                  <div className="flex items-center rounded-full border border-white/15 bg-black/40 px-2 py-1">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="p-1 text-white/75 hover:text-white"
                      aria-label="Decrease seats"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-7 text-center text-sm font-bold text-white">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(8, q + 1))}
                      className="p-1 text-white/75 hover:text-white"
                      aria-label="Increase seats"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleBestSeats}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-xs font-bold text-black hover:bg-[#f5b82e] transition-colors"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Best {quantity} {quantity === 1 ? "seat" : "seats"}
                  </button>
                </div>
              </div>

              {/* Your Seats */}
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">
                  Your Seats
                </p>
                <div className="mt-2 rounded-xl border border-white/10 bg-black/30 p-3.5">
                  {selectedSeats.length === 0 ? (
                    <p className="text-xs text-white/50">
                      Click any seat in the hall, or let us pick the best ones.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {selectedSeats.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => handleToggleSeat(s.id)}
                          className="rounded-lg border border-teal-400/40 bg-teal-400/15 px-2.5 py-1 text-xs font-semibold text-teal-200 hover:bg-rose-500/20 hover:border-rose-400/40"
                        >
                          {s.id} · ₹{s.price} ×
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Continue */}
            <div className="mt-6 border-t border-white/10 pt-4">
              <div className="mb-3 flex items-end justify-between">
                <div>
                  <p className="text-xs text-white/75">
                    {selectedSeats.length} {selectedSeats.length === 1 ? "ticket" : "tickets"}
                  </p>
                  <p className="text-[11px] text-white/45">+ fees ₹{convenienceFee}</p>
                </div>
                <p className="text-2xl font-bold text-white">₹{seatSubtotal}</p>
              </div>
              <button
                type="button"
                disabled={selectedSeats.length === 0}
                onClick={() => setStep("snacks")}
                className="w-full rounded-xl bg-[#f5b82e] py-3 text-xs font-bold uppercase tracking-[0.16em] text-black transition-colors hover:bg-[#f7c654] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/35"
              >
                Continue · Add Snacks
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Snacks Step */}
      {step === "snacks" && (
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl tracking-wide text-white">
                GRAB A BITE FOR THE SHOW
              </h2>
              <p className="text-sm text-white/60">
                Pre-order gourmet popcorn & beverages delivered straight to{" "}
                <strong className="text-white">{selectedSeats.map((s) => s.id).join(", ")}</strong>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStep("review")}
              className="rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white/80 hover:border-white/40 hover:text-white"
            >
              Skip snacks →
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SNACKS.map((item) => {
              const count = snackCart[item.id] ?? 0;
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0f1118] p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className="flex h-12 w-12 items-center justify-center rounded-xl"
                        style={{ backgroundColor: `${item.accent}22`, color: item.accent }}
                      >
                        <Popcorn className="h-6 w-6" />
                      </div>
                      {item.badge && (
                        <span className="rounded-full bg-[#f5b82e]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#f5b82e]">
                          {item.badge}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-4 font-semibold text-white">{item.name}</h3>
                    <p className="mt-1 text-xs text-white/55">{item.subtitle}</p>
                    <p className="mt-2 text-[11px] text-emerald-400">
                      ● Pure Veg · {item.calories}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                    <span className="text-lg font-bold text-white">₹{item.price}</span>
                    {count === 0 ? (
                      <button
                        type="button"
                        onClick={() => handleSnackDelta(item.id, 1)}
                        className="rounded-full border border-[#f5b82e] px-4 py-1.5 text-xs font-bold text-[#f5b82e] hover:bg-[#f5b82e] hover:text-black transition-colors"
                      >
                        + Add
                      </button>
                    ) : (
                      <div className="flex items-center gap-2 rounded-full bg-[#f5b82e] px-2 py-1 text-black">
                        <button
                          type="button"
                          onClick={() => handleSnackDelta(item.id, -1)}
                          className="p-0.5"
                          aria-label={`Remove ${item.name}`}
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[1.25rem] text-center text-xs font-bold">
                          {count}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleSnackDelta(item.id, 1)}
                          className="p-0.5"
                          aria-label={`Add ${item.name}`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/15 bg-[#0f1118] p-5">
            <div>
              <p className="text-xs text-white/60">
                {selectedSeats.length} tickets (₹{seatSubtotal}) + Snacks (₹{snackSubtotal}) + Fees (₹{convenienceFee})
              </p>
              <p className="text-2xl font-bold text-white">Total ₹{grandTotal}</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setStep("seats")}
                className="rounded-full border border-white/15 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/5"
              >
                ← Change seats
              </button>
              <button
                type="button"
                onClick={() => setStep("review")}
                className="rounded-full bg-[#f5b82e] px-7 py-3 text-xs font-bold uppercase tracking-wider text-black hover:bg-[#f7c654]"
              >
                Review & Pay
              </button>
            </div>
          </div>
        </main>
      )}

      {/* Review & Pay Step */}
      {step === "review" && (
        <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10 sm:px-6">
          <div className="rounded-3xl border border-white/15 bg-[#0f1118] p-6 sm:p-8 shadow-2xl">
            <h2 className="font-display text-3xl tracking-wide text-white">
              REVIEW YOUR BOOKING
            </h2>
            <p className="mt-1 text-sm text-white/60">
              {movie.title} · {show.format} · {show.language}
            </p>

            <div className="mt-6 space-y-3 rounded-2xl border border-white/10 bg-black/30 p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-white/60">Theatre</span>
                <span className="font-medium text-white">
                  {theatre.name}, {city}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">Showtime</span>
                <span className="font-medium text-white">
                  {dayLabel} · {show.time} ({show.screenName})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">Seats ({selectedSeats.length})</span>
                <span className="font-semibold text-teal-300">
                  {selectedSeats.map((s) => s.id).join(", ")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">Tickets subtotal</span>
                <span className="text-white">₹{seatSubtotal}</span>
              </div>
              {snackSubtotal > 0 && (
                <div className="flex justify-between">
                  <span className="text-white/60">Snacks & Beverages</span>
                  <span className="text-white">₹{snackSubtotal}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-white/60">Convenience fee & GST</span>
                <span className="text-white">₹{convenienceFee}</span>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-3 text-base font-bold">
                <span className="text-white">Amount Payable</span>
                <span className="text-[#f5b82e]">₹{grandTotal}</span>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
              Demo checkout — no real payment is charged. Instant QR pass generated locally.
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setStep("snacks")}
                className="rounded-full border border-white/15 px-5 py-3 text-xs font-semibold text-white hover:bg-white/5"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={handleConfirmPayment}
                className="flex-1 rounded-full bg-[#f5b82e] py-3 text-sm font-bold text-black hover:bg-[#f7c654] transition-colors"
              >
                Pay ₹{grandTotal} & Generate QR Ticket
              </button>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
