/**
 * OMDb API helper — handles movie metadata lookups.
 * We use OMDb because it accepts IMDb IDs directly (tt0133093)
 * and returns clean, well-structured data.
 */

const OMDB_BASE = "https://www.omdbapi.com";

export async function fetchMovieById(imdbId) {
  const apiKey = process.env.OMDB_API_KEY;
  if (!apiKey) throw new Error("OMDB_API_KEY is not set");

  const url = `${OMDB_BASE}/?i=${imdbId}&apikey=${apiKey}&plot=full`;
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error(`OMDb request failed: ${res.status}`);
  }

  const data = await res.json();

  // OMDb returns { Response: "False", Error: "..." } on bad IDs
  if (data.Response === "False") {
    throw new Error(data.Error || "Movie not found");
  }

  // normalize into a cleaner shape
  return {
    title: data.Title,
    year: data.Year,
    rated: data.Rated,
    released: data.Released,
    runtime: data.Runtime,
    genre: data.Genre,
    director: data.Director,
    actors: data.Actors, // comma-separated string
    plot: data.Plot,
    poster: data.Poster !== "N/A" ? data.Poster : null,
    imdbRating: data.imdbRating,
    imdbId: data.imdbID,
    ratings: data.Ratings || [],
    boxOffice: data.BoxOffice,
    language: data.Language,
    country: data.Country,
  };
}
