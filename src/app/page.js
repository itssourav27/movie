import SearchBar from "@/components/SearchBar";
import { EmptyState } from "@/components/ErrorState";

/**
 * Home page — just a clean search bar with an empty state.
 * We keep this minimal so the focus is on the results page.
 */
export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <a href="/" className="flex items-center gap-2">
            <span className="text-xl">🎬</span>
            <span className="font-semibold text-white text-sm">
              Movie Insight
            </span>
          </a>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-2xl -mt-20">
          <div className="text-center mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3">
              AI Movie Insight Builder
            </h1>
            <p className="text-gray-400 text-sm">
              Enter an IMDb ID to get AI-powered sentiment analysis of audience
              reviews
            </p>
          </div>

          <SearchBar />

          <div className="mt-12">
            <EmptyState />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-4 text-center text-xs text-gray-600">
        Built with Next.js, OMDb &amp; Gemini AI
      </footer>
    </div>
  );
}
