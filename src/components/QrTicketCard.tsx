"use client";

import { useMemo } from "react";
import { Calendar, Clock, MapPin, Armchair, Popcorn, Trash2 } from "lucide-react";
import { buildQrMatrix } from "@/lib/qr";
import { BookedTicket } from "@/store/useBookingStore";

interface QrTicketCardProps {
  ticket: BookedTicket;
  onRemove?: (id: string) => void;
}

export function QrTicketCard({ ticket, onRemove }: QrTicketCardProps) {
  const matrix = useMemo(() => buildQrMatrix(ticket.id), [ticket.id]);

  return (
    <div className="overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-br from-[#151822] to-[#0b0d14] shadow-2xl">
      <div className="flex flex-col md:flex-row">
        {/* Left Details */}
        <div className="flex-1 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-block rounded-full bg-[#f5b82e]/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#f5b82e]">
                {ticket.format} · {ticket.language}
              </span>
              <h3 className="mt-2 font-display text-3xl tracking-wide text-white">
                {ticket.movieTitle}
              </h3>
            </div>
            {onRemove && (
              <button
                type="button"
                onClick={() => onRemove(ticket.id)}
                title="Remove ticket"
                className="rounded-full p-2 text-white/40 hover:bg-white/10 hover:text-rose-400 transition-colors"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-white/80">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#f5b82e] shrink-0" />
              <span className="truncate">
                {ticket.theatreName}, {ticket.city}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#f5b82e] shrink-0" />
              <span>{ticket.dayLabel}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#f5b82e] shrink-0" />
              <span>{ticket.showTime}</span>
            </div>
            <div className="flex items-center gap-2">
              <Armchair className="h-4 w-4 text-emerald-400 shrink-0" />
              <span className="font-semibold text-white">
                {ticket.seats.join(", ")}
              </span>
            </div>
          </div>

          {ticket.snacks.length > 0 && (
            <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white/60">
                <Popcorn className="h-3.5 w-3.5 text-[#f5b82e]" />
                Pre-ordered Snacks
              </div>
              <p className="mt-1 text-xs text-white/80">
                {ticket.snacks.map((s) => `${s.qty}× ${s.name}`).join(" · ")}
              </p>
            </div>
          )}

          <div className="mt-5 flex items-center justify-between border-t border-dashed border-white/15 pt-4 text-sm">
            <span className="text-white/55">Booking ID: {ticket.id}</span>
            <span className="font-bold text-white">Paid ₹{ticket.totalAmount}</span>
          </div>
        </div>

        {/* Right QR Code */}
        <div className="flex flex-col items-center justify-center border-t md:border-t-0 md:border-l border-dashed border-white/15 bg-black/30 p-6 md:w-56">
          <div className="rounded-2xl bg-white p-3 shadow-lg">
            <svg
              viewBox={`0 0 ${matrix.length} ${matrix.length}`}
              className="h-32 w-32"
              shapeRendering="crispEdges"
              aria-label={`QR code for ticket ${ticket.id}`}
            >
              <rect width={matrix.length} height={matrix.length} fill="#ffffff" />
              {matrix.map((row, r) =>
                row.map((filled, c) =>
                  filled ? (
                    <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#09090b" />
                  ) : null
                )
              )}
            </svg>
          </div>
          <p className="mt-3 text-center text-[11px] font-medium uppercase tracking-widest text-white/55">
            Scan at Audi Gate
          </p>
        </div>
      </div>
    </div>
  );
}
