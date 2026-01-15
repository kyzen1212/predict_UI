export type Sentiment = "bullish" | "bearish";
export type Confidence = "high" | "medium" | "low";
export type Direction = "above" | "below";
export type Platform = "polymarket" | "kalshi";

export interface Market {
  marketId: string;
  platform: Platform;
  strike: number;
  targetDate: string;
  direction: Direction;
  probability: number;
  probabilityChange: number;
  volume: number;
  hoursToExpiry: number;
  distanceFromSpot: number;
  question: string;
  expiryCategory: string;
}

export interface AssetData {
  sentiment: Sentiment;
  currentPrice: number;
  change24h: number;
  summary: string;
  keyMarkets: Market[];
}

export interface MarketContext {
  averageHoursToExpiry: number;
  allSettlingSoon: boolean;
  allNearTerm: boolean;
  interpretationNote: string;
}

export interface Metadata {
  windowHours: number;
  marketsAnalyzed: number;
  dataStart: string;
  dataEnd: string;
  generatedAt: string;
  stale: boolean;
  marketContext: MarketContext;
}

export interface MarketData {
  success: boolean;
  data: {
    narrative: string;
    assets: {
      BTC: AssetData;
      ETH: AssetData;
    };
    overallSentiment: Sentiment;
    confidenceLevel: Confidence;
    metadata: Metadata;
  };
  timestamp: string;
}

export interface StrikeRange {
  rangeLabel: string;
  minStrike: number;
  maxStrike: number;
  markets: Market[];
  avgProbability: number;
  totalVolume: number;
  marketCount: number;
  dominantDirection: Direction;
}

export type AssetType = "BTC" | "ETH";
