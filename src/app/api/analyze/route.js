/**
 * POST /api/analyze
 *
 * Receives movie metadata (ratings, plot, genre, etc.) and runs
 * it through Gemini to produce a sentiment summary + classification.
 *
 * Body: { movieData: { title, imdbRating, ratings, plot, genre, ... } }
 */

import { NextResponse } from "next/server";
import { analyzeSentiment } from "@/lib/ai";

export async function POST(request) {
  try {
    const body = await request.json();
    const { movieData } = body;

    if (!movieData || !movieData.title) {
      return NextResponse.json(
        { error: "Missing 'movieData' with movie details in request body" },
        { status: 400 },
      );
    }

    const analysis = await analyzeSentiment(movieData);

    return NextResponse.json(analysis);
  } catch (err) {
    console.error("Analysis error:", err.message);
    return NextResponse.json(
      { error: "AI analysis failed. Please try again." },
      { status: 500 },
    );
  }
}
