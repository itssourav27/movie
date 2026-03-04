/**
 * GET /api/movie?id=tt0133093
 *
 * Fetches movie metadata from OMDb.
 * Results are cached for 30 min to avoid redundant API calls.
 */

import { NextResponse } from "next/server";
import { fetchMovieById } from "@/lib/omdb";
import { get as cacheGet, set as cacheSet } from "@/lib/cache";

// basic IMDb ID validation — should look like tt1234567
function isValidImdbId(id) {
  return /^tt\d{7,8}$/.test(id);
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id")?.trim();

  if (!id) {
    return NextResponse.json(
      { error: "Missing 'id' query parameter. Example: ?id=tt0133093" },
      { status: 400 },
    );
  }

  if (!isValidImdbId(id)) {
    return NextResponse.json(
      { error: "Invalid IMDb ID format. Expected something like tt0133093" },
      { status: 400 },
    );
  }

  // check cache first
  const cacheKey = `movie:${id}`;
  const cached = cacheGet(cacheKey);
  if (cached) {
    return NextResponse.json({ ...cached, fromCache: true });
  }

  try {
    const movie = await fetchMovieById(id);

    const result = { movie };
    cacheSet(cacheKey, result);

    return NextResponse.json(result);
  } catch (err) {
    console.error("Movie fetch error:", err.message);

    const status = err.message.includes("not found") ? 404 : 500;
    return NextResponse.json(
      { error: err.message || "Failed to fetch movie data" },
      { status },
    );
  }
}
