import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Market, StrikeRange, Direction, AssetType } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number, asset: AssetType): string {
  if (asset === "BTC") {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);
}

export function formatPercentage(value: number, includeSign = true): string {
  const formatted = Math.abs(value).toFixed(2);
  if (includeSign) {
    return value >= 0 ? `+${formatted}%` : `-${formatted}%`;
  }
  return `${formatted}%`;
}

export function formatProbability(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}

export function formatRelativeTime(timestamp: string): string {
  const now = new Date();
  const date = new Date(timestamp);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

export function formatHoursToExpiry(hours: number): string {
  if (hours < 24) return `${Math.round(hours)}h`;
  const days = Math.floor(hours / 24);
  return `${days}d`;
}

export function formatVolume(volume: number): string {
  if (volume >= 1_000_000) {
    return `$${(volume / 1_000_000).toFixed(1)}M`;
  }
  if (volume >= 1_000) {
    return `$${(volume / 1_000).toFixed(1)}K`;
  }
  return `$${volume.toFixed(0)}`;
}

export function formatStrike(strike: number, asset: AssetType): string {
  if (asset === "BTC") {
    if (strike >= 1000) {
      return `$${(strike / 1000).toFixed(0)}k`;
    }
    return `$${strike}`;
  }
  return `$${strike.toLocaleString()}`;
}

export function groupMarketsByStrikeRange(
  markets: Market[],
  asset: AssetType
): StrikeRange[] {
  const rangeSize = asset === "BTC" ? 5000 : 200;
  const rangeMap = new Map<string, Market[]>();

  markets.forEach((market) => {
    const rangeStart = Math.floor(market.strike / rangeSize) * rangeSize;
    const rangeEnd = rangeStart + rangeSize;
    const key = `${rangeStart}-${rangeEnd}`;

    if (!rangeMap.has(key)) {
      rangeMap.set(key, []);
    }
    rangeMap.get(key)!.push(market);
  });

  const ranges: StrikeRange[] = [];

  rangeMap.forEach((marketsInRange, key) => {
    const [min, max] = key.split("-").map(Number);
    const avgProbability =
      marketsInRange.reduce((sum, m) => sum + m.probability, 0) /
      marketsInRange.length;
    const totalVolume = marketsInRange.reduce((sum, m) => sum + m.volume, 0);

    const aboveCount = marketsInRange.filter(
      (m) => m.direction === "above"
    ).length;
    const belowCount = marketsInRange.length - aboveCount;
    const dominantDirection: Direction =
      aboveCount >= belowCount ? "above" : "below";

    const rangeLabel =
      asset === "BTC"
        ? `$${(min / 1000).toFixed(0)}k - $${(max / 1000).toFixed(0)}k`
        : `$${min.toLocaleString()} - $${max.toLocaleString()}`;

    ranges.push({
      rangeLabel,
      minStrike: min,
      maxStrike: max,
      markets: marketsInRange,
      avgProbability,
      totalVolume,
      marketCount: marketsInRange.length,
      dominantDirection,
    });
  });

  return ranges.sort((a, b) => a.minStrike - b.minStrike);
}
