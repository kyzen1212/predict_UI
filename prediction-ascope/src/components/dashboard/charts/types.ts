import { Market, AssetType, Platform } from "@/lib/types";

export type ChartType = "targets" | "distribution" | "volume";
export type PlatformFilter = "all" | Platform;
export type ExpiryDateFilter = "all" | string;

export interface ExpiryDateTabConfig {
  id: ExpiryDateFilter;
  label: string;
  fullDate: string;
  hoursToExpiry?: number;
}

export interface BaseChartProps {
  markets: Market[];
  asset: AssetType;
  currentPrice: number;
}

export interface AggregatedMarket {
  strike: number;
  strikeLabel: string;
  probability: number;
  volume: number;
  marketCount: number;
  direction: "above" | "below";
}

export interface PriceTargetDataPoint {
  strike: number;
  strikeLabel: string;
  probability: number;
  volume: number;
  marketCount: number;
}

export interface DistributionDataPoint {
  rangeStart: number;
  rangeEnd: number;
  rangeLabel: string;
  probability: number;
  midpoint: number;
}

export interface VolumeDataPoint {
  strike: number;
  strikeLabel: string;
  volume: number;
  direction: "above" | "below";
  marketCount: number;
}
