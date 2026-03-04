"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import SearchBar from "@/components/SearchBar";
import MovieCard from "@/components/MovieCard";
import CastList from "@/components/CastList";
import SentimentPanel from "@/components/SentimentPanel";
import {
  MovieCardSkeleton,
  CastSkeleton,
  SentimentSkeleton,
} from "@/components/SkeletonLoader";
import { ErrorState } from "@/components/ErrorState";

/**
 * Movie results page — /movie/[id]
 *
 * Flow:
 * 1. Fetch movie metadata from /api/movie
 * 2. Once we have the movie data, fire off /api/analyze for AI sentiment
 * 3. Render results as they come in (movie data first, then AI analysis)
 */
export default function MoviePage() {
  const params = useParams();
  const router = useRouter();
  const movieId = params.id;

  const [movie, setMovie] = useState(null);
  const [analysis, setAnalysis] = useState(null);

  const [movieLoading, setMovieLoading] = useState(true);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch movie data on mount
  useEffect(() => {
    if (!movieId) return;

    let cancelled = false;

    async function loadMovie() {
      setMovieLoading(true);
      setError(null);

      try {
        const res = await fetch(`/api/movie?id=${movieId}`);
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Failed to fetch movie");
        }

        if (cancelled) return;

        setMovie(data.movie);
        setMovieLoading(false);

        // kick off AI analysis using the movie's ratings data
        loadAnalysis(data.movie);
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
          setMovieLoading(false);
        }
      }
    }

    async function loadAnalysis(movieData) {
      setAnalysisLoading(true);
      try {
        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ movieData }),
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "AI analysis failed");
        }

        if (!cancelled) {
          setAnalysis(data);
        }
      } catch (err) {
        console.error("Analysis error:", err);
        if (!cancelled) {
          setAnalysis({
            summary: "AI analysis could not be completed. " + err.message,
            sentiment: "mixed",
            confidence: 0,
            themes: [],
            positivePoints: [],
            negativePoints: [],
            ratingsUsed: 0,
          });
        }
      } finally {
        if (!cancelled) setAnalysisLoading(false);
      }
    }

    loadMovie();

    return () => {
      cancelled = true;
    };
  }, [movieId]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header with search */}
      <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <a href="/" className="flex items-center gap-2 shrink-0">
            <span className="text-xl">🎬</span>
            <span className="font-semibold text-white text-sm hidden sm:inline">
              Movie Insight
            </span>
          </a>
          <div className="flex-1">
            <SearchBar />
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        {error ? (
          <ErrorState message={error} onRetry={() => router.refresh()} />
        ) : (
          <div className="space-y-6">
            {/* Movie card */}
            {movieLoading ? <MovieCardSkeleton /> : <MovieCard movie={movie} />}

            {/* Cast */}
            {movieLoading ? (
              <CastSkeleton />
            ) : (
              movie && <CastList actors={movie.actors} />
            )}

            {/* AI Sentiment */}
            {movieLoading ? (
              <SentimentSkeleton />
            ) : (
              <SentimentPanel analysis={analysis} loading={analysisLoading} />
            )}

            {/* Source note */}
            {!movieLoading && analysis && analysis.ratingsUsed > 0 && (
              <p className="text-xs text-gray-600 text-center pt-4 animate-fade-in-up delay-300">
                AI analysis based on {analysis.ratingsUsed} rating source
                {analysis.ratingsUsed !== 1 ? "s" : ""} (IMDb, Rotten Tomatoes,
                Metacritic)
              </p>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-4 text-center text-xs text-gray-600">
        Built with Next.js, OMDb &amp; Gemini AI
      </footer>
    </div>
  );
}
