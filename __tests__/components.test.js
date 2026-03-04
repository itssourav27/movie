/**
 * Basic component render tests.
 * We verify components render without crashing + show expected content.
 */

import { render, screen } from "@testing-library/react";
import MovieCard from "@/components/MovieCard";
import CastList from "@/components/CastList";
import SentimentPanel from "@/components/SentimentPanel";
import { ErrorState, EmptyState } from "@/components/ErrorState";

// mock movie data that matches our normalized OMDb shape
const mockMovie = {
  title: "The Matrix",
  year: "1999",
  rated: "R",
  runtime: "136 min",
  genre: "Action, Sci-Fi",
  director: "Lana Wachowski, Lilly Wachowski",
  actors: "Keanu Reeves, Laurence Fishburne, Carrie-Anne Moss",
  plot: "A computer hacker learns about the true nature of reality.",
  poster: "https://example.com/poster.jpg",
  imdbRating: "8.7",
  imdbId: "tt0133093",
  ratings: [],
  boxOffice: "$171,479,930",
  language: "English",
  country: "USA",
};

const mockAnalysis = {
  summary: "Audiences overwhelmingly praise the groundbreaking visual effects.",
  sentiment: "positive",
  confidence: 0.92,
  themes: ["visual effects", "philosophy", "action"],
  positivePoints: ["Innovative storytelling", "Great performances"],
  negativePoints: ["Some dated CGI"],
  ratingsUsed: 3,
};

// ── MovieCard ─────────────────────────────────────────

describe("MovieCard", () => {
  test("renders movie title and year", () => {
    render(<MovieCard movie={mockMovie} />);
    expect(screen.getByText("The Matrix")).toBeInTheDocument();
    expect(screen.getByText("1999")).toBeInTheDocument();
  });

  test("renders poster image", () => {
    render(<MovieCard movie={mockMovie} />);
    const img = screen.getByAltText("The Matrix poster");
    expect(img).toBeInTheDocument();
  });

  test("renders genre tags", () => {
    render(<MovieCard movie={mockMovie} />);
    expect(screen.getByText("Action")).toBeInTheDocument();
    expect(screen.getByText("Sci-Fi")).toBeInTheDocument();
  });

  test("renders rating", () => {
    render(<MovieCard movie={mockMovie} />);
    expect(screen.getByText("8.7")).toBeInTheDocument();
  });

  test("returns null when no movie", () => {
    const { container } = render(<MovieCard movie={null} />);
    expect(container.firstChild).toBeNull();
  });
});

// ── CastList ──────────────────────────────────────────

describe("CastList", () => {
  test("renders cast member names", () => {
    render(<CastList actors={mockMovie.actors} />);
    expect(screen.getByText("Keanu Reeves")).toBeInTheDocument();
    expect(screen.getByText("Laurence Fishburne")).toBeInTheDocument();
  });

  test("returns null when actors is N/A", () => {
    const { container } = render(<CastList actors="N/A" />);
    expect(container.firstChild).toBeNull();
  });
});

// ── SentimentPanel ────────────────────────────────────

describe("SentimentPanel", () => {
  test("renders sentiment badge", () => {
    render(<SentimentPanel analysis={mockAnalysis} loading={false} />);
    expect(screen.getByText("Positive")).toBeInTheDocument();
  });

  test("renders summary text", () => {
    render(<SentimentPanel analysis={mockAnalysis} loading={false} />);
    expect(
      screen.getByText(/groundbreaking visual effects/),
    ).toBeInTheDocument();
  });

  test("renders themes", () => {
    render(<SentimentPanel analysis={mockAnalysis} loading={false} />);
    expect(screen.getByText("visual effects")).toBeInTheDocument();
    expect(screen.getByText("philosophy")).toBeInTheDocument();
  });

  test("shows loading skeleton when loading", () => {
    render(<SentimentPanel analysis={null} loading={true} />);
    expect(screen.getByText("AI Sentiment Analysis")).toBeInTheDocument();
    expect(
      screen.getByText("Analyzing reviews with AI..."),
    ).toBeInTheDocument();
  });

  test("renders rating source count", () => {
    render(<SentimentPanel analysis={mockAnalysis} loading={false} />);
    expect(screen.getByText(/3 rating sources/)).toBeInTheDocument();
  });
});

// ── Error/Empty States ────────────────────────────────

describe("ErrorState", () => {
  test("renders error message", () => {
    render(<ErrorState message="Movie not found" />);
    expect(screen.getByText("Movie not found")).toBeInTheDocument();
  });

  test("renders retry button when onRetry provided", () => {
    render(<ErrorState message="Oops" onRetry={() => {}} />);
    expect(screen.getByText("Try Again")).toBeInTheDocument();
  });
});

describe("EmptyState", () => {
  test("renders example movie IDs", () => {
    render(<EmptyState />);
    expect(screen.getByText("tt0133093")).toBeInTheDocument();
    expect(screen.getByText("tt1375666")).toBeInTheDocument();
  });
});
