import { Market, AssetType, Direction, Platform } from "@/lib/types";
import { formatStrike } from "@/lib/utils";
import {
  PriceTargetDataPoint,
  DistributionDataPoint,
  VolumeDataPoint,
  PlatformFilter,
  ExpiryDateFilter,
  ExpiryDateTabConfig,
} from "./types";

/**
 * Extract platform from marketId prefix
 * marketId format: "polymarket_..." or "kalshi_..."
 */
function getPlatformFromMarketId(marketId: string): Platform {
  if (marketId.startsWith("polymarket")) {
    return "polymarket";
  }
  return "kalshi";
}

/**
 * Get platform for a market (uses explicit field or extracts from marketId)
 */
function getMarketPlatform(market: Market): Platform {
  // Use explicit platform if available, otherwise extract from marketId
  if (market.platform) {
    return market.platform;
  }
  return getPlatformFromMarketId(market.marketId);
}

/**
 * Filter markets by platform
 */
export function filterByPlatform(
  markets: Market[],
  platform: PlatformFilter
): Market[] {
  if (platform === "all") {
    return markets;
  }
  return markets.filter((m) => getMarketPlatform(m) === platform);
}

/**
 * Get platform counts for tab labels
 */
export function getPlatformCounts(markets: Market[]): Record<PlatformFilter, number> {
  const polymarketCount = markets.filter((m) => getMarketPlatform(m) === "polymarket").length;
  const kalshiCount = markets.filter((m) => getMarketPlatform(m) === "kalshi").length;
  return {
    all: markets.length,
    polymarket: polymarketCount,
    kalshi: kalshiCount,
  };
}

/**
 * Format target date to short display label
 * Input: "2026-01-16" -> Output: "Jan 16"
 */
export function formatExpiryDateLabel(isoDate: string): string {
  const date = new Date(isoDate);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/**
 * Extract unique target dates from markets and return sorted tab configs
 */
export function getExpiryDateTabs(markets: Market[]): ExpiryDateTabConfig[] {
  const dateMap = new Map<string, number>();

  markets.forEach((m) => {
    if (m.targetDate && !dateMap.has(m.targetDate)) {
      dateMap.set(m.targetDate, m.hoursToExpiry);
    }
  });

  const tabs: ExpiryDateTabConfig[] = Array.from(dateMap.entries()).map(
    ([date, hoursToExpiry]) => ({
      id: date,
      label: formatExpiryDateLabel(date),
      fullDate: date,
      hoursToExpiry,
    })
  );

  // Sort by hoursToExpiry (nearest first)
  tabs.sort((a, b) => (a.hoursToExpiry ?? Infinity) - (b.hoursToExpiry ?? Infinity));

  return tabs;
}

/**
 * Get expiry date counts for tab labels
 */
export function getExpiryDateCounts(markets: Market[]): Record<string, number> {
  const counts: Record<string, number> = { all: markets.length };

  markets.forEach((m) => {
    if (m.targetDate) {
      counts[m.targetDate] = (counts[m.targetDate] || 0) + 1;
    }
  });

  return counts;
}

/**
 * Filter markets by expiry date
 */
export function filterByExpiryDate(
  markets: Market[],
  targetDate: ExpiryDateFilter
): Market[] {
  if (targetDate === "all") {
    return markets;
  }
  return markets.filter((m) => m.targetDate === targetDate);
}

/**
 * Aggregate markets at the same strike using volume-weighted average.
 * This handles the case where multiple markets exist at the same strike price.
 */
export function aggregateByStrike(
  markets: Market[],
  direction: Direction,
  asset: AssetType
): PriceTargetDataPoint[] {
  // Filter by direction first
  const filtered = markets.filter((m) => m.direction === direction);

  // Group by strike
  const groups = new Map<number, Market[]>();
  filtered.forEach((m) => {
    const existing = groups.get(m.strike) || [];
    groups.set(m.strike, [...existing, m]);
  });

  // Volume-weighted average for each strike
  const aggregated = Array.from(groups.entries()).map(([strike, mkts]) => {
    const totalVolume = mkts.reduce((sum, m) => sum + m.volume, 0);

    // Handle edge case where total volume is 0
    const weightedProb =
      totalVolume > 0
        ? mkts.reduce((sum, m) => sum + m.probability * m.volume, 0) / totalVolume
        : mkts.reduce((sum, m) => sum + m.probability, 0) / mkts.length;

    return {
      strike,
      strikeLabel: formatStrike(strike, asset),
      probability: weightedProb,
      volume: totalVolume,
      marketCount: mkts.length,
    };
  });

  return aggregated.sort((a, b) => a.strike - b.strike);
}

/**
 * Transform markets to price target data with aggregation
 */
export function transformToPriceTargetData(
  markets: Market[],
  direction: Direction,
  asset: AssetType
): PriceTargetDataPoint[] {
  return aggregateByStrike(markets, direction, asset);
}

/**
 * Transform markets to distribution data using aggregated above strikes.
 * Uses the formula: P(price in [A,B]) = P(above A) - P(above B)
 */
export function transformToDistributionData(
  markets: Market[],
  asset: AssetType
): DistributionDataPoint[] {
  // Get aggregated above markets (sorted by strike ascending)
  const aggregatedAbove = aggregateByStrike(markets, "above", asset);

  if (aggregatedAbove.length < 2) {
    return [];
  }

  const distribution: DistributionDataPoint[] = [];

  // Calculate probability for each range between adjacent strikes
  for (let i = 0; i < aggregatedAbove.length - 1; i++) {
    const lowerStrike = aggregatedAbove[i];
    const upperStrike = aggregatedAbove[i + 1];

    // P(in range) = P(above lower) - P(above upper)
    const rangeProbability = lowerStrike.probability - upperStrike.probability;

    // Clamp negative probabilities (data inconsistency)
    const clampedProb = Math.max(0, rangeProbability);

    distribution.push({
      rangeStart: lowerStrike.strike,
      rangeEnd: upperStrike.strike,
      rangeLabel: `${formatStrike(lowerStrike.strike, asset)} - ${formatStrike(upperStrike.strike, asset)}`,
      probability: clampedProb,
      midpoint: (lowerStrike.strike + upperStrike.strike) / 2,
    });
  }

  // Normalize probabilities to sum to 1 for cleaner display
  const totalProb = distribution.reduce((sum, d) => sum + d.probability, 0);
  if (totalProb > 0) {
    distribution.forEach((d) => {
      d.probability = d.probability / totalProb;
    });
  }

  return distribution;
}

/**
 * Transform markets to volume data with aggregation per strike
 */
export function transformToVolumeData(
  markets: Market[],
  asset: AssetType
): VolumeDataPoint[] {
  // Group by strike + direction
  const groups = new Map<string, Market[]>();
  markets.forEach((m) => {
    const key = `${m.strike}-${m.direction}`;
    const existing = groups.get(key) || [];
    groups.set(key, [...existing, m]);
  });

  // Aggregate volume per strike + direction
  const aggregated = Array.from(groups.entries()).map(([key, mkts]) => {
    const [strikeStr, direction] = key.split("-");
    const strike = Number(strikeStr);
    const totalVolume = mkts.reduce((sum, m) => sum + m.volume, 0);

    return {
      strike,
      strikeLabel: formatStrike(strike, asset),
      volume: totalVolume,
      direction: direction as Direction,
      marketCount: mkts.length,
    };
  });

  return aggregated.sort((a, b) => a.strike - b.strike);
}

export const CHART_COLORS = {
  bullish: "var(--chart-bullish)",
  bearish: "var(--chart-bearish)",
  accent: "var(--chart-accent)",
  grid: "var(--chart-grid)",
  text: "var(--chart-text)",
} as const;

export const CHART_MARGINS = {
  top: 8,
  right: 8,
  left: -20,
  bottom: 0,
};
