"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Search bar component with IMDb ID validation.
 * Shows inline error if the format looks wrong.
 */
export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim().toLowerCase();

    // quick validation before navigating
    if (!trimmed) {
      setError("Please enter an IMDb ID");
      return;
    }

    if (!/^tt\d{7,8}$/.test(trimmed)) {
      setError("IMDb IDs look like tt0133093 (starts with 'tt' + 7-8 digits)");
      return;
    }

    setError("");
    router.push(`/movie/${trimmed}`);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-lg mx-auto">
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (error) setError(""); // clear error on typing
            }}
            placeholder="Enter IMDb ID (e.g. tt0133093)"
            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg
                       text-gray-100 placeholder-gray-500
                       focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                       transition-all duration-200"
            spellCheck={false}
          />
        </div>
        <button
          type="submit"
          className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg
                     hover:bg-blue-500 active:bg-blue-700
                     transition-colors duration-200
                     focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-950"
        >
          Search
        </button>
      </div>

      {error && (
        <p className="mt-2 text-sm text-red-400 animate-fade-in-up">{error}</p>
      )}
    </form>
  );
}
