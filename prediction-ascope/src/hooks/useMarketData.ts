"use client";

import { useState, useEffect, useCallback } from "react";
import { MarketData } from "@/lib/types";
import { fetchMarketDataClient } from "@/lib/api";

const POLL_INTERVAL = 5 * 60 * 1000; // 5 minutes

interface UseMarketDataReturn {
  data: MarketData;
  lastUpdated: Date;
  isRefreshing: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
}

export function useMarketData(initialData: MarketData): UseMarketDataReturn {
  const [data, setData] = useState<MarketData>(initialData);
  const [lastUpdated, setLastUpdated] = useState<Date>(
    new Date(initialData.timestamp)
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    setError(null);

    try {
      const newData = await fetchMarketDataClient();
      setData(newData);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Failed to fetch data"));
      console.error("Refresh failed:", err);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const interval = setInterval(refresh, POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [refresh]);

  return { data, lastUpdated, isRefreshing, error, refresh };
}
