/**
 * Displays the cast as a row of "chips".
 * The data comes as a comma-separated string from OMDb.
 */
export default function CastList({ actors }) {
  if (!actors || actors === "N/A") return null;

  const castMembers = actors.split(", ").filter(Boolean);

  return (
    <div className="animate-fade-in-up delay-100">
      <h3 className="text-lg font-semibold text-white mb-3">Cast</h3>
      <div className="flex flex-wrap gap-2">
        {castMembers.map((name) => (
          <span
            key={name}
            className="inline-flex items-center gap-1.5 px-3 py-1.5
                       bg-gray-800 border border-gray-700 rounded-full
                       text-sm text-gray-300 hover:bg-gray-750 transition-colors"
          >
            {/* Simple avatar circle with first letter */}
            <span className="w-5 h-5 rounded-full bg-gray-700 flex items-center justify-center text-xs text-gray-400 font-medium">
              {name.charAt(0)}
            </span>
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}
