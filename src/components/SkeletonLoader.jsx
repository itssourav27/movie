/**
 * Skeleton loaders for the movie results page.
 * Shows a shimmering placeholder while data loads.
 */
export function MovieCardSkeleton() {
  return (
    <div className="flex flex-col sm:flex-row gap-6 bg-gray-900 rounded-xl p-6 border border-gray-800">
      {/* Poster placeholder */}
      <div className="flex-shrink-0 self-center sm:self-start">
        <div className="skeleton w-48 h-72 rounded-lg" />
      </div>

      {/* Text placeholders */}
      <div className="flex-1 space-y-4">
        <div className="skeleton h-7 w-2/3" />
        <div className="flex gap-2">
          <div className="skeleton h-4 w-16" />
          <div className="skeleton h-4 w-20" />
          <div className="skeleton h-4 w-12" />
        </div>
        <div className="flex gap-2">
          <div className="skeleton h-6 w-16 rounded-full" />
          <div className="skeleton h-6 w-20 rounded-full" />
          <div className="skeleton h-6 w-14 rounded-full" />
        </div>
        <div className="skeleton h-4 w-24" />
        <div className="space-y-2">
          <div className="skeleton h-3 w-full" />
          <div className="skeleton h-3 w-full" />
          <div className="skeleton h-3 w-4/5" />
        </div>
        <div className="skeleton h-3 w-40" />
      </div>
    </div>
  );
}

export function CastSkeleton() {
  return (
    <div>
      <div className="skeleton h-5 w-16 mb-3" />
      <div className="flex flex-wrap gap-2">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="skeleton h-8 w-28 rounded-full" />
        ))}
      </div>
    </div>
  );
}

export function SentimentSkeleton() {
  return (
    <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
      <div className="skeleton h-5 w-48 mb-4" />
      <div className="space-y-3">
        <div className="skeleton h-8 w-24 rounded-full" />
        <div className="skeleton h-3 w-full" />
        <div className="skeleton h-3 w-5/6" />
        <div className="skeleton h-3 w-4/6" />
      </div>
    </div>
  );
}
