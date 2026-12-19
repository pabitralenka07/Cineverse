import { notFound } from "next/navigation";
import { getMovieById } from "@/lib/movies";
import { MovieDetailClient } from "@/components/MovieDetailClient";

export default async function MoviePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const movie = getMovieById(id);
  if (!movie) notFound();

  return <MovieDetailClient movie={movie} />;
}
