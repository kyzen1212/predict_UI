import { MarketData } from "./types";

const API_URL =
  "https://prediction-market-sentiment.whixh139.workers.dev/api/summary?window=24";

export async function fetchMarketData(): Promise<MarketData> {
  const res = await fetch(API_URL, {
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch market data: ${res.status}`);
  }

  return res.json();
}

export async function fetchMarketDataClient(): Promise<MarketData> {
  const res = await fetch("/api/market-data", {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch market data: ${res.status}`);
  }

  return res.json();
}
