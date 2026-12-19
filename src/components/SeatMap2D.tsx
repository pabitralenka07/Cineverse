"use client";

import { AuditoriumLayout, SEAT_CATEGORIES } from "@/lib/seatEngine";

interface SeatMap2DProps {
  layout: AuditoriumLayout;
  selectedSeatIds: string[];
  onToggleSeat: (seatId: string) => void;
}

export function SeatMap2D({ layout, selectedSeatIds, onToggleSeat }: SeatMap2DProps) {
  const selected = new Set(selectedSeatIds);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center overflow-auto bg-[#090a10] p-4 sm:p-6">
      <div className="mb-6 w-full max-w-xl text-center">
        <div className="mx-auto h-2 w-4/5 rounded-full bg-gradient-to-r from-transparent via-teal-400 to-transparent opacity-80 shadow-[0_0_24px_rgba(45,212,191,0.5)]" />
        <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.35em] text-white/45">
          All Eyes This Way · Screen
        </p>
      </div>

      <div className="space-y-2">
        {layout.rows.map((row) => (
          <div key={row.rowLabel} className="flex items-center gap-2">
            <span className="w-5 text-right font-mono text-xs text-white/50">
              {row.rowLabel}
            </span>
            <div className="flex items-center gap-1.5">
              {row.seats.map((seat, idx) => {
                const isSelected = selected.has(seat.id);
                const tierColor = SEAT_CATEGORIES[seat.category].color;
                const isAisleGap = idx === layout.aisleAfterCol + 1;

                return (
                  <button
                    key={seat.id}
                    type="button"
                    disabled={seat.sold}
                    onClick={() => onToggleSeat(seat.id)}
                    title={`${seat.id} · ${SEAT_CATEGORIES[seat.category].label} · ₹${seat.price}`}
                    style={{
                      marginLeft: isAisleGap ? "1rem" : undefined,
                      borderColor: seat.sold
                        ? "rgba(255,255,255,0.08)"
                        : isSelected
                        ? "#2dd4bf"
                        : `${tierColor}99`,
                      backgroundColor: seat.sold
                        ? "#181a24"
                        : isSelected
                        ? "#14b8a6"
                        : `${tierColor}22`,
                    }}
                    className={`h-6 w-6 sm:h-7 sm:w-7 rounded-md border text-[10px] font-semibold transition-transform ${
                      seat.sold
                        ? "cursor-not-allowed text-white/20"
                        : isSelected
                        ? "scale-105 text-black shadow-md shadow-teal-500/30"
                        : "text-white/85 hover:scale-105"
                    }`}
                  >
                    {seat.seatNumber}
                  </button>
                );
              })}
            </div>
            <span className="w-5 font-mono text-xs text-white/50">
              {row.rowLabel}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
