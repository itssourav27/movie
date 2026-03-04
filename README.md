# AI Movie Insight Builder

An intelligent movie analysis app that fetches movie data and uses AI to summarize audience sentiment. Enter any IMDb movie ID and get detailed metadata alongside AI-generated sentiment analysis powered by Google Gemini.

![Next.js](https://img.shields.io/badge/Next.js-16-black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8)
![Gemini AI](https://img.shields.io/badge/Gemini-2.0_Flash-4285f4)

## Features

- **Movie metadata** — title, poster, cast, year, rating, runtime, genre, plot
- **AI sentiment analysis** — sentiment summary, classification (positive/mixed/negative), key themes, pros & cons
- **Ratings-driven AI analysis** — feeds IMDb, Rotten Tomatoes & Metacritic scores to Gemini for intelligent interpretation
- **Smart caching** — in-memory TTL cache avoids redundant API calls
- **Skeleton loaders** — shimmer animation while data loads
- **Responsive design** — works on desktop and mobile
- **Error handling** — graceful fallbacks for missing data, bad IDs, API failures

## Architecture

```
┌──────────────────────────────────────────────┐
│              Next.js App Router               │
│                                              │
│  Home Page (/)         Movie Page (/movie/id)│
│  └─ SearchBar          ├─ MovieCard          │
│                        ├─ CastList           │
│                        └─ SentimentPanel     │
├──────────────────────────────────────────────┤
│              API Routes                       │
│                                              │
│  GET  /api/movie?id=tt0133093                │
│  POST /api/analyze  { movieData }            │
├──────────────────────────────────────────────┤
│              Library Layer                    │
│  omdb.js ─── movie metadata (OMDb API)       │
│  ai.js   ─── sentiment pipeline (Gemini)     │
│  cache.js ── in-memory cache with TTL        │
└──────────────────────────────────────────────┘
```

### AI Approach

OMDb provides aggregate ratings from multiple sources (IMDb, Rotten Tomatoes, Metacritic). We feed these ratings along with movie metadata (plot, genre, director) to Google Gemini (2.0 Flash model) with a structured prompt that asks for:

1. A 2-3 sentence audience sentiment summary
2. Sentiment classification: `positive`, `mixed`, or `negative`
3. Confidence score (0-1)
4. Key themes extracted from the movie's genre and plot
5. Positive and negative talking points

This approach is practical and effective — aggregate ratings are real audience sentiment data, and the AI interprets what those numbers mean in context. The prompt explicitly requests JSON output for reliable parsing, with fallback handling if the model returns unexpected formats.

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── movie/route.js       # Movie data endpoint
│   │   └── analyze/route.js     # AI analysis endpoint
│   ├── movie/[id]/page.js       # Results page
│   ├── layout.js
│   ├── page.js                  # Home/search page
│   └── globals.css
├── components/
│   ├── SearchBar.jsx            # IMDb ID input with validation
│   ├── MovieCard.jsx            # Poster + metadata display
│   ├── CastList.jsx             # Cast member chips
│   ├── SentimentPanel.jsx       # AI insights panel
│   ├── SkeletonLoader.jsx       # Loading skeletons
│   └── ErrorState.jsx           # Error & empty states
└── lib/
    ├── omdb.js                  # OMDb API client
    ├── ai.js                    # Gemini sentiment pipeline
    └── cache.js                 # In-memory TTL cache
```

## Setup Instructions

### Prerequisites

- Node.js 18+
- npm

### 1. Clone and install

```bash
git clone <your-repo-url>
cd movie
npm install
```

### 2. Configure environment variables

Copy the example file and fill in your API keys:

```bash
cp .env.example .env.local
```

You need two API keys (both free):

| Key              | Where to get it                                                  |
| ---------------- | ---------------------------------------------------------------- |
| `OMDB_API_KEY`   | [omdbapi.com/apikey.aspx](http://www.omdbapi.com/apikey.aspx)    |
| `GEMINI_API_KEY` | [aistudio.google.com/apikey](https://aistudio.google.com/apikey) |

### 3. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and enter an IMDb ID like `tt0133093` (The Matrix).

### 4. Run tests

```bash
npm test
```

## API Usage

### GET /api/movie

Fetch movie metadata.

```
GET /api/movie?id=tt0133093
```

**Response:**

```json
{
  "movie": {
    "title": "The Matrix",
    "year": "1999",
    "poster": "https://...",
    "imdbRating": "8.7",
    "actors": "Keanu Reeves, Laurence Fishburne, ...",
    "plot": "...",
    "ratings": [
      { "Source": "Internet Movie Database", "Value": "8.7/10" },
      { "Source": "Rotten Tomatoes", "Value": "83%" },
      { "Source": "Metacritic", "Value": "73/100" }
    ]
  }
}
```

### POST /api/analyze

Run AI sentiment analysis on movie data.

```json
POST /api/analyze
{
  "movieData": {
    "title": "The Matrix",
    "imdbRating": "8.7",
    "ratings": [...],
    "plot": "...",
    "genre": "Action, Sci-Fi"
  }
}
```

**Response:**

```json
{
  "summary": "Audiences overwhelmingly praise...",
  "sentiment": "positive",
  "confidence": 0.92,
  "themes": ["visual effects", "philosophy"],
  "positivePoints": ["Innovative storytelling"],
  "negativePoints": ["Some dated CGI"],
  "ratingsUsed": 3
}
```

## Deployment (Vercel)

### Option 1: Deploy via Vercel CLI

```bash
npm i -g vercel
vercel
```

### Option 2: Deploy via GitHub

1. Push your repo to GitHub
2. Go to [vercel.com/new](https://vercel.com/new)
3. Import your repository
4. Add environment variables (`OMDB_API_KEY`, `GEMINI_API_KEY`)
5. Deploy

The project works out of the box on Vercel — no special configuration needed since it's a standard Next.js app.

## Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, Tailwind CSS 4
- **Backend:** Next.js API Routes (serverless functions on Vercel)
- **Movie Data:** OMDb API (metadata + aggregate ratings)
- **AI:** Google Gemini 2.0 Flash
- **Testing:** Jest + React Testing Library
- **Deployment:** Vercel
