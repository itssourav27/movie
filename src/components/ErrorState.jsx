/**
 * Error and empty state components.
 * Used when things go wrong or there's nothing to show yet.
 */

export function ErrorState({ message, onRetry }) {
  return (
    <div className="text-center py-12 px-6 animate-fade-in-up">
      <div className="text-4xl mb-4">😕</div>
      <h3 className="text-lg font-medium text-white mb-2">
        Something went wrong
      </h3>
      <p className="text-gray-400 text-sm max-w-md mx-auto mb-6">
        {message ||
          "We couldn't fetch the movie data. Please check the ID and try again."}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg border border-gray-700
                     hover:bg-gray-700 transition-colors text-sm"
        >
          Try Again
        </button>
      )}
    </div>
  );
}

export function EmptyState() {
  return (
    <div className="text-center py-16 px-6">
      <div className="text-5xl mb-4">🎬</div>
      <h3 className="text-xl font-medium text-white mb-2">
        Discover Movie Insights
      </h3>
      <p className="text-gray-400 text-sm max-w-sm mx-auto mb-6">
        Enter an IMDb movie ID to get AI-powered analysis of audience sentiment,
        along with detailed movie info.
      </p>
      <div className="flex flex-col items-center gap-2 text-xs text-gray-600">
        <span>Try these examples:</span>
        <div className="flex gap-2">
          {["tt0133093", "tt1375666", "tt0468569"].map((id) => (
            <a
              key={id}
              href={`/movie/${id}`}
              className="px-2.5 py-1 bg-gray-800 border border-gray-700 rounded text-gray-400
                         hover:text-gray-200 hover:border-gray-600 transition-colors"
            >
              {id}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
