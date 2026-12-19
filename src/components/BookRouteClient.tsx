"use client";

import { useMemo } from "react";
import { Movie } from "@/lib/movies";
import { findShowById, getDayOptions } from "@/lib/showtimes";
import { useBookingStore } from "@/store/useBookingStore";
import { BookingFlow } from "./BookingFlow";

export function BookRouteClient({
  movie,
  showId,
}: {
  movie: Movie;
  showId: string;
}) {
  const city = useBookingStore((s) => s.city);
  const selectedDayKey = useBookingStore((s) => s.selectedDayKey);

  const dayLabel = useMemo(() => {
    const match = getDayOptions().find((d) => d.key === selectedDayKey);
    return match ? `${match.label}, ${match.sub}` : "Today";
  }, [selectedDayKey]);

  const resolved = useMemo(
    () => findShowById(movie, city, selectedDayKey, showId),
    [movie, city, selectedDayKey, showId]
  );

  if (!resolved) return null;

  return (
    <BookingFlow
      movie={movie}
      theatre={resolved.theatre}
      show={resolved.show}
      dayLabel={dayLabel}
    />
  );
}
