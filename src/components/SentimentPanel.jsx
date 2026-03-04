/**
 * AI Sentiment Analysis panel.
 * Shows the summary, classification badge, themes, and pros/cons.
 * Includes a simple visual sentiment bar.
 */

// Color mapping for sentiment badges
const sentimentConfig = {
  positive: {
    bg: "bg-green-900/50",
    border: "border-green-700",
    text: "text-green-400",
    barColor: "bg-green-500",
    label: "Positive",
    emoji: "👍",
  },
  negative: {
    bg: "bg-red-900/50",
    border: "border-red-700",
    text: "text-red-400",
    barColor: "bg-red-500",
    label: "Negative",
    emoji: "👎",
  },
  mixed: {
    bg: "bg-yellow-900/50",
    border: "border-yellow-700",
    text: "text-yellow-400",
    barColor: "bg-yellow-500",
    label: "Mixed",
    emoji: "🤔",
  },
};

function ConfidenceBar({ confidence, color }) {
  const percent = Math.round((confidence || 0) * 100);
  return (
    <div className="mt-2">
      <div className="flex justify-between text-xs text-gray-500 mb-1">
        <span>Confidence</span>
        <span>{percent}%</span>
      </div>
      <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
        <div
          className={`h-full ${color} rounded-full transition-all duration-1000 ease-out`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

export default function SentimentPanel({ analysis, loading }) {
  if (loading) {
    return (
      <div className="bg-gray-900 rounded-xl p-6 border border-gray-800 animate-fade-in-up delay-200">
        <h3 className="text-lg font-semibold text-white mb-4">
          AI Sentiment Analysis
        </h3>
        <div className="space-y-3">
          <div className="skeleton h-4 w-3/4" />
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-4 w-5/6" />
          <div className="skeleton h-8 w-24 mt-4" />
        </div>
        <p className="text-xs text-gray-600 mt-4">
          Analyzing reviews with AI...
        </p>
      </div>
    );
  }

  if (!analysis) return null;

  const config = sentimentConfig[analysis.sentiment] || sentimentConfig.mixed;

  return (
    <div className="bg-gray-900 rounded-xl p-6 border border-gray-800 animate-fade-in-up delay-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">
          AI Sentiment Analysis
        </h3>
        {analysis.ratingsUsed > 0 && (
          <span className="text-xs text-gray-500">
            Based on {analysis.ratingsUsed} rating source
            {analysis.ratingsUsed !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* Sentiment badge */}
      <div className="flex items-center gap-3 mb-4">
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium
                      ${config.bg} ${config.border} ${config.text} border`}
        >
          <span>{config.emoji}</span>
          {config.label}
        </span>
        {analysis.confidence > 0 && (
          <div className="flex-1 max-w-xs">
            <ConfidenceBar
              confidence={analysis.confidence}
              color={config.barColor}
            />
          </div>
        )}
      </div>

      {/* Summary */}
      <p className="text-gray-300 text-sm leading-relaxed mb-5">
        {analysis.summary}
      </p>

      {/* Themes */}
      {analysis.themes?.length > 0 && (
        <div className="mb-5">
          <h4 className="text-sm font-medium text-gray-400 mb-2">Key Themes</h4>
          <div className="flex flex-wrap gap-2">
            {analysis.themes.map((theme, i) => (
              <span
                key={i}
                className="px-2.5 py-1 text-xs bg-blue-900/30 text-blue-300 rounded-full border border-blue-800/50"
              >
                {theme}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Pros and cons side by side */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {analysis.positivePoints?.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-green-400 mb-2">
              What people liked
            </h4>
            <ul className="space-y-1">
              {analysis.positivePoints.map((point, i) => (
                <li
                  key={i}
                  className="text-sm text-gray-400 flex items-start gap-1.5"
                >
                  <span className="text-green-500 mt-0.5 shrink-0">+</span>
                  {point}
                </li>
              ))}
            </ul>
          </div>
        )}
        {analysis.negativePoints?.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-red-400 mb-2">
              Common complaints
            </h4>
            <ul className="space-y-1">
              {analysis.negativePoints.map((point, i) => (
                <li
                  key={i}
                  className="text-sm text-gray-400 flex items-start gap-1.5"
                >
                  <span className="text-red-500 mt-0.5 shrink-0">−</span>
                  {point}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
