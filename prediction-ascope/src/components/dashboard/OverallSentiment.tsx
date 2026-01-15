import { Sentiment, Confidence } from "@/lib/types";
import { SentimentBadge, ConfidenceBadge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { TrendUp, TrendDown } from "@phosphor-icons/react/dist/ssr";

interface OverallSentimentProps {
  sentiment: Sentiment;
  confidence: Confidence;
}

export function OverallSentiment({
  sentiment,
  confidence,
}: OverallSentimentProps) {
  const Icon = sentiment === "bullish" ? TrendUp : TrendDown;

  return (
    <Card className="animate-slide-up">
      <div className="flex flex-col items-center text-center py-2">
        <span className="text-xs text-foreground-subtle uppercase tracking-wider mb-3">
          Overall Market Sentiment
        </span>
        <div className="flex items-center gap-3 mb-3">
          <div
            className={`p-3 rounded-md ${
              sentiment === "bullish"
                ? "bg-sentiment-bullish/10"
                : "bg-sentiment-bearish/10"
            }`}
          >
            <Icon
              size={28}
              weight="bold"
              className={
                sentiment === "bullish"
                  ? "text-sentiment-bullish"
                  : "text-sentiment-bearish"
              }
            />
          </div>
          <SentimentBadge sentiment={sentiment} size="lg" />
        </div>
        <ConfidenceBadge confidence={confidence} />
      </div>
    </Card>
  );
}
