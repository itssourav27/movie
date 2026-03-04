/**
 * Movie card showing poster + key metadata.
 * Handles missing poster gracefully with a placeholder.
 */
export default function MovieCard({ movie }) {
  if (!movie) return null;

  return (
    <div className="flex flex-col sm:flex-row gap-6 bg-gray-900 rounded-xl p-6 border border-gray-800 animate-fade-in-up">
      {/* Poster */}
      <div className="flex-shrink-0 self-center sm:self-start">
        {movie.poster ? (
          <img
            src={movie.poster}
            alt={`${movie.title} poster`}
            className="w-48 h-72 object-cover rounded-lg shadow-lg"
            loading="lazy"
          />
        ) : (
          <div className="w-48 h-72 bg-gray-800 rounded-lg flex items-center justify-center text-gray-500 text-sm">
            No poster available
          </div>
        )}
      </div>

      {/* Metadata */}
      <div className="flex-1 min-w-0">
        <h2 className="text-2xl font-bold text-white mb-1">{movie.title}</h2>

        <div className="flex flex-wrap items-center gap-2 mb-4 text-sm text-gray-400">
          <span>{movie.year}</span>
          <span className="text-gray-600">•</span>
          <span>{movie.runtime}</span>
          <span className="text-gray-600">•</span>
          <span>{movie.rated}</span>
        </div>

        {/* Genre tags */}
        <div className="flex flex-wrap gap-2 mb-4">
          {movie.genre?.split(", ").map((g) => (
            <span
              key={g}
              className="px-2.5 py-0.5 text-xs font-medium bg-gray-800 text-gray-300 rounded-full border border-gray-700"
            >
              {g}
            </span>
          ))}
        </div>

        {/* Ratings row */}
        <div className="flex items-center gap-4 mb-4">
          {movie.imdbRating && movie.imdbRating !== "N/A" && (
            <div className="flex items-center gap-1.5">
              <span className="text-yellow-400 text-lg">★</span>
              <span className="font-semibold text-white">
                {movie.imdbRating}
              </span>
              <span className="text-gray-500 text-sm">/ 10</span>
            </div>
          )}
          {movie.boxOffice && movie.boxOffice !== "N/A" && (
            <span className="text-sm text-gray-400">
              Box Office: {movie.boxOffice}
            </span>
          )}
        </div>

        {/* Plot */}
        <p className="text-gray-300 text-sm leading-relaxed line-clamp-4">
          {movie.plot}
        </p>

        {/* Director */}
        {movie.director && movie.director !== "N/A" && (
          <p className="mt-3 text-sm text-gray-500">
            Directed by <span className="text-gray-300">{movie.director}</span>
          </p>
        )}
      </div>
    </div>
  );
}
