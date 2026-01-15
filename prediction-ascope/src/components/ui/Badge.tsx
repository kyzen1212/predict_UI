import { cn } from "@/lib/utils";
import { Sentiment, Confidence } from "@/lib/types";

interface SentimentBadgeProps {
  sentiment: Sentiment;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function SentimentBadge({
  sentiment,
  size = "md",
  className,
}: SentimentBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center font-medium rounded uppercase tracking-wider",
        sentiment === "bullish" &&
          "bg-sentiment-bullish/10 text-sentiment-bullish",
        sentiment === "bearish" &&
          "bg-sentiment-bearish/10 text-sentiment-bearish",
        size === "sm" && "px-1.5 py-0.5 text-[10px]",
        size === "md" && "px-2 py-1 text-xs",
        size === "lg" && "px-3 py-1.5 text-sm",
        className
      )}
    >
      {sentiment}
    </span>
  );
}

interface ConfidenceBadgeProps {
  confidence: Confidence;
  className?: string;
}

export function ConfidenceBadge({
  confidence,
  className,
}: ConfidenceBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-1 text-xs font-medium rounded uppercase tracking-wider",
        confidence === "high" &&
          "bg-confidence-high/10 text-confidence-high",
        confidence === "medium" &&
          "bg-confidence-medium/10 text-confidence-medium",
        confidence === "low" && "bg-confidence-low/10 text-confidence-low",
        className
      )}
    >
      {confidence} confidence
    </span>
  );
}

interface DirectionBadgeProps {
  direction: "above" | "below";
  className?: string;
}

export function DirectionBadge({ direction, className }: DirectionBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-1.5 py-0.5 text-[10px] font-medium rounded uppercase tracking-wider",
        direction === "above" && "bg-accent/10 text-accent",
        direction === "below" && "bg-foreground-subtle/10 text-foreground-subtle",
        className
      )}
    >
      {direction}
    </span>
  );
}
