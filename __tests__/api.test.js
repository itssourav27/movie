/**
 * API / lib unit tests.
 *
 * We test the pieces we can test without real API keys:
 * - Cache logic (fully local)
 * - Review preparation/truncation logic
 * - Prompt building
 * - IMDb ID validation (same regex the route uses)
 */

import { get, set, clear } from "@/lib/cache";
import { formatRatings, buildPrompt, buildLocalAnalysis } from "@/lib/ai";

// ── Cache tests ──────────────────────────────────────────

describe("Cache", () => {
  beforeEach(() => {
    clear();
  });

  test("returns null for missing keys", () => {
    expect(get("nonexistent")).toBeNull();
  });

  test("stores and retrieves data", () => {
    set("movie:tt0133093", { title: "The Matrix" });
    const result = get("movie:tt0133093");
    expect(result).toEqual({ title: "The Matrix" });
  });

  test("returns null for expired entries", () => {
    // set with a TTL of 1 ms
    set("old-key", { data: "stale" }, 1);

    // wait a bit for the TTL to expire, then check
    return new Promise((resolve) => {
      setTimeout(() => {
        const result = get("old-key");
        expect(result).toBeNull();
        resolve();
      }, 10);
    });
  });

  test("clear removes all entries", () => {
    set("key1", "value1");
    set("key2", "value2");
    clear();

    expect(get("key1")).toBeNull();
    expect(get("key2")).toBeNull();
  });
});

// ── AI helpers tests ─────────────────────────────────────

// ── AI helpers tests ─────────────────────────────────────

const mockMovieData = {
  title: "The Matrix",
  year: "1999",
  genre: "Action, Sci-Fi",
  director: "Lana Wachowski, Lilly Wachowski",
  plot: "A computer hacker learns about the true nature of reality.",
  imdbRating: "8.7",
  ratings: [
    { Source: "Internet Movie Database", Value: "8.7/10" },
    { Source: "Rotten Tomatoes", Value: "83%" },
    { Source: "Metacritic", Value: "73/100" },
  ],
  runtime: "136 min",
  rated: "R",
  boxOffice: "$171,479,930",
};

describe("formatRatings", () => {
  test("formats ratings array into readable string", () => {
    const result = formatRatings(mockMovieData.ratings);
    expect(result).toContain("Internet Movie Database: 8.7/10");
    expect(result).toContain("Rotten Tomatoes: 83%");
    expect(result).toContain("Metacritic: 73/100");
  });

  test("returns fallback for empty ratings", () => {
    expect(formatRatings([])).toBe("No ratings available");
    expect(formatRatings(null)).toBe("No ratings available");
  });
});

describe("buildPrompt", () => {
  test("includes movie title in the prompt", () => {
    const prompt = buildPrompt(mockMovieData);
    expect(prompt).toContain("The Matrix");
  });

  test("includes ratings data", () => {
    const prompt = buildPrompt(mockMovieData);
    expect(prompt).toContain("8.7/10");
    expect(prompt).toContain("83%");
  });

  test("includes genre and plot", () => {
    const prompt = buildPrompt(mockMovieData);
    expect(prompt).toContain("Action, Sci-Fi");
    expect(prompt).toContain("computer hacker");
  });

  test("asks for JSON format", () => {
    const prompt = buildPrompt(mockMovieData);
    expect(prompt).toContain("JSON");
    expect(prompt).toContain("sentiment");
  });
});

// ── IMDb ID validation (mirrors the route logic) ────────

describe("IMDb ID validation", () => {
  const isValidImdbId = (id) => /^tt\d{7,8}$/.test(id);

  test("accepts valid IDs", () => {
    expect(isValidImdbId("tt0133093")).toBe(true); // The Matrix
    expect(isValidImdbId("tt1375666")).toBe(true); // Inception
    expect(isValidImdbId("tt10872600")).toBe(true); // 8-digit
  });

  test("rejects invalid formats", () => {
    expect(isValidImdbId("")).toBe(false);
    expect(isValidImdbId("0133093")).toBe(false); // missing tt
    expect(isValidImdbId("tt123")).toBe(false); // too short
    expect(isValidImdbId("tt12345678901")).toBe(false); // too long
    expect(isValidImdbId("nm0000151")).toBe(false); // person ID, not movie
  });
});

// ── Local fallback analysis tests ────────────────────────

describe("buildLocalAnalysis", () => {
  test("returns positive for high-rated movie", () => {
    const result = buildLocalAnalysis(mockMovieData);
    expect(result.sentiment).toBe("positive");
    expect(result.confidence).toBeGreaterThan(0.5);
    expect(result.themes).toContain("Action");
    expect(result.positivePoints.length).toBeGreaterThan(0);
    expect(result.negativePoints.length).toBeGreaterThan(0);
    expect(result.source).toBe("local-fallback");
  });

  test("returns negative for low-rated movie", () => {
    const lowRated = { ...mockMovieData, imdbRating: "3.2", boxOffice: "N/A" };
    const result = buildLocalAnalysis(lowRated);
    expect(result.sentiment).toBe("negative");
    expect(result.summary).toContain("negative");
  });

  test("returns mixed for mid-range movie", () => {
    const midRated = { ...mockMovieData, imdbRating: "6.5" };
    const result = buildLocalAnalysis(midRated);
    expect(result.sentiment).toBe("mixed");
  });

  test("includes ratingsUsed count", () => {
    const result = buildLocalAnalysis(mockMovieData);
    expect(result.ratingsUsed).toBe(3);
  });
});
