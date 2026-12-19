"use client";

import Link from "next/link";
import { Ticket, ArrowRight } from "lucide-react";
import { useBookingStore } from "@/store/useBookingStore";
import { QrTicketCard } from "@/components/QrTicketCard";

export default function TicketsPage() {
  const tickets = useBookingStore((s) => s.tickets);
  const removeTicket = useBookingStore((s) => s.removeTicket);

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl tracking-wide text-white">
            MY TICKETS
          </h1>
          <p className="mt-1 text-sm text-white/60">
            Saved locally on this device. Present the QR code at the auditorium gate.
          </p>
        </div>

        <Link
          href="/#now-showing"
          className="inline-flex items-center gap-2 rounded-full bg-[#f5b82e] px-5 py-2.5 text-xs font-bold text-black hover:bg-[#f7c654]"
        >
          Book another movie
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {tickets.length === 0 ? (
        <div className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 bg-[#0d0f17] p-12 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f5b82e]/15 text-[#f5b82e]">
            <Ticket className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-white">No tickets booked yet</h2>
          <p className="mt-1 max-w-sm text-sm text-white/55">
            Explore the 3D panorama hero or Now Showing section, pick your seats inside the 3D hall, and your QR pass will appear here.
          </p>
          <Link
            href="/"
            className="mt-6 rounded-full bg-white px-6 py-2.5 text-xs font-bold text-black hover:bg-[#f5b82e]"
          >
            Browse movies
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {tickets.map((ticket) => (
            <QrTicketCard
              key={ticket.id}
              ticket={ticket}
              onRemove={removeTicket}
            />
          ))}
        </div>
      )}
    </main>
  );
}
