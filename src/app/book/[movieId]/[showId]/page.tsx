import { notFound } from "next/navigation";
import { getMovieById } from "@/lib/movies";
import { BookRouteClient } from "@/components/BookRouteClient";

export default async function BookPage({
  params,
}: {
  params: Promise<{ movieId: string; showId: string }>;
}) {
  const { movieId, showId } = await params;
  const movie = getMovieById(movieId);
  if (!movie) notFound();

  return <BookRouteClient movie={movie} showId={showId} />;
}
