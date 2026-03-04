/**
 * AI Sentiment Analysis pipeline using Google Gemini.
 *
 * Since we don't have individual user reviews, we feed the AI:
 * - Aggregate ratings (IMDb, Rotten Tomatoes, Metacritic from OMDb)
 * - Movie plot, genre, and other metadata
 *
 * The AI synthesizes this into a meaningful audience sentiment summary.
 * This is a practical approach — ratings ARE audience sentiment data.
 */

import { GoogleGenerativeAI } from "@google/generative-ai";

// Format ratings array from OMDb into a readable string
export function formatRatings(ratings) {
  if (!ratings || ratings.length === 0) return "No ratings available";

  return ratings.map((r) => `${r.Source}: ${r.Value}`).join(", ");
}

export function buildPrompt(movieData) {
  const ratingsStr = formatRatings(movieData.ratings);

  return `You are a movie analyst. Based on the following movie data and aggregate audience/critic ratings, provide an analysis of likely audience sentiment.

Movie: "${movieData.title}" (${movieData.year})
Genre: ${movieData.genre}
Director: ${movieData.director}
Plot: ${movieData.plot}
IMDb Rating: ${movieData.imdbRating}/10
All Ratings: ${ratingsStr}
Runtime: ${movieData.runtime}
Rated: ${movieData.rated}
Box Office: ${movieData.boxOffice || "N/A"}

Analyze the ratings and movie details, then return a JSON object with exactly this structure:
{
  "summary": "A 2-3 sentence summary of what audiences likely think about this movie based on the ratings and details",
  "sentiment": "positive" | "mixed" | "negative",
  "confidence": 0.0 to 1.0,
  "themes": ["theme1", "theme2", "theme3"],
  "positivePoints": ["point1", "point2"],
  "negativePoints": ["point1", "point2"]
}

Rules:
- "sentiment" must be exactly one of: "positive", "mixed", "negative"
- Derive sentiment from the actual ratings (e.g., IMDb 7+ and RT 70%+ → likely positive)
- "themes" should have 2-5 items based on genre and plot
- Keep "summary" conversational but data-driven
- "positivePoints" and "negativePoints" should reflect what audiences typically praise or criticize based on the ratings and genre
- Return ONLY valid JSON, no markdown or extra text`;
}

/**
 * Local fallback analysis built entirely from ratings data.
 * Used when Gemini API is unavailable or quota-exhausted.
 */
export function buildLocalAnalysis(movieData) {
  const imdb = parseFloat(movieData.imdbRating) || 0;
  const genres = (movieData.genre || "")
    .split(",")
    .map((g) => g.trim())
    .filter(Boolean);

  let sentiment = "mixed";
  let confidence = 0.6;
  if (imdb >= 7.5) {
    sentiment = "positive";
    confidence = 0.85;
  } else if (imdb >= 6.0) {
    sentiment = "mixed";
    confidence = 0.7;
  } else {
    sentiment = "negative";
    confidence = 0.75;
  }

  const positivePoints = [];
  const negativePoints = [];

  if (imdb >= 7.0)
    positivePoints.push(
      `Strong IMDb rating of ${movieData.imdbRating}/10 reflects broad audience approval`,
    );
  if (imdb >= 8.0)
    positivePoints.push("Rated among the top-tier films on IMDb");
  if (movieData.boxOffice && movieData.boxOffice !== "N/A")
    positivePoints.push(
      `Box office performance of ${movieData.boxOffice} signals commercial appeal`,
    );
  if (positivePoints.length === 0)
    positivePoints.push("May appeal to fans of " + (genres[0] || "this genre"));

  if (imdb < 7.0)
    negativePoints.push(
      `IMDb rating of ${movieData.imdbRating}/10 suggests room for improvement`,
    );
  if (imdb < 5.0)
    negativePoints.push(
      "Below-average ratings indicate audience disappointment",
    );
  if (negativePoints.length === 0)
    negativePoints.push("Some audiences may find certain elements divisive");

  const ratingsStr = formatRatings(movieData.ratings);
  const summary = `Based on aggregate ratings (${ratingsStr}), "${movieData.title}" (${movieData.year}) has a ${sentiment} audience reception. ${
    sentiment === "positive"
      ? "Critics and viewers broadly agree this is a strong film."
      : sentiment === "negative"
        ? "Audiences have generally not responded well to this one."
        : "Audience reactions are divided, with both praise and criticism."
  }`;

  return {
    summary,
    sentiment,
    confidence,
    themes: genres.slice(0, 5),
    positivePoints,
    negativePoints,
    ratingsUsed: movieData.ratings?.length || 0,
    source: "local-fallback",
  };
}

// Models to try in order — if one model's quota is exhausted, fall back
const GEMINI_MODELS = [
  "gemini-2.0-flash",
  "gemini-1.5-flash",
  "gemini-2.0-flash-lite",
];

const MAX_RETRIES = 2;

async function callGeminiWithRetry(apiKey, prompt) {
  const genAI = new GoogleGenerativeAI(apiKey);
  let lastError;

  for (const modelName of GEMINI_MODELS) {
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        console.log(`Trying model: ${modelName} (attempt ${attempt + 1})`);
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(prompt);
        const response = result.response;
        return response.text();
      } catch (err) {
        lastError = err;
        const is429 = err?.status === 429 || err?.message?.includes("429");
        const is503 = err?.status === 503 || err?.message?.includes("503");

        if (is429) {
          console.warn(
            `Model ${modelName} quota exhausted, trying next model...`,
          );
          break; // try next model, don't retry same model on 429
        }
        if (is503 && attempt < MAX_RETRIES) {
          const delay = 1000 * (attempt + 1);
          console.warn(
            `Model ${modelName} overloaded, retrying in ${delay}ms...`,
          );
          await new Promise((r) => setTimeout(r, delay));
          continue;
        }
        // other errors — break out and try next model
        console.warn(`Model ${modelName} error: ${err.message}`);
        break;
      }
    }
  }
  throw lastError;
}

export async function analyzeSentiment(movieData) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not set");

  // edge case: no ratings data at all
  if (!movieData.imdbRating || movieData.imdbRating === "N/A") {
    return {
      summary:
        "No audience ratings are available for this movie yet. Check back later for audience insights.",
      sentiment: "mixed",
      confidence: 0,
      themes: [],
      positivePoints: [],
      negativePoints: [],
      ratingsUsed: 0,
    };
  }

  const prompt = buildPrompt(movieData);

  try {
    const text = await callGeminiWithRetry(apiKey, prompt);

    // Gemini sometimes wraps JSON in ```json ... ```, strip that
    const cleaned = text
      .replace(/```json\s*/g, "")
      .replace(/```\s*/g, "")
      .trim();

    try {
      const parsed = JSON.parse(cleaned);
      return {
        ...parsed,
        ratingsUsed: movieData.ratings?.length || 0,
      };
    } catch (parseErr) {
      console.error("Failed to parse Gemini response:", text);
      return {
        summary:
          "AI analysis could not be completed. The model returned an unexpected format.",
        sentiment: "mixed",
        confidence: 0,
        themes: [],
        positivePoints: [],
        negativePoints: [],
        ratingsUsed: movieData.ratings?.length || 0,
        rawResponse: text,
      };
    }
  } catch (err) {
    // All Gemini models failed — fall back to local analysis
    console.warn(
      "All Gemini models failed, using local fallback:",
      err.message,
    );
    return buildLocalAnalysis(movieData);
  }
}
