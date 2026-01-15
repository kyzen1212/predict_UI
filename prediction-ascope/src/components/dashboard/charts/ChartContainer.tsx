"use client";

import { useState, useMemo } from "react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { formatStrike } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { BaseChartProps, ChartType, PlatformFilter, ExpiryDateFilter } from "./types";
import {
  filterByPlatform,
  getPlatformCounts,
  filterByExpiryDate,
  getExpiryDateTabs,
  getExpiryDateCounts,
} from "./chartUtils";
import { PriceTargetChart } from "./PriceTargetChart";
import { DistributionChart } from "./DistributionChart";
import { VolumeChart } from "./VolumeChart";

interface ChartTabConfig {
  id: ChartType;
  label: string;
}

interface PlatformTabConfig {
  id: PlatformFilter;
  label: string;
}

const chartTabs: ChartTabConfig[] = [
  { id: "targets", label: "Price Targets" },
  { id: "distribution", label: "Distribution" },
  { id: "volume", label: "Activity" },
];

const platformTabs: PlatformTabConfig[] = [
  { id: "all", label: "All" },
  { id: "polymarket", label: "Polymarket" },
  { id: "kalshi", label: "Kalshi" },
];

export function ChartContainer({ markets, asset, currentPrice }: BaseChartProps) {
  const [activeChart, setActiveChart] = useState<ChartType>("targets");
  const [activePlatform, setActivePlatform] = useState<PlatformFilter>("all");
  const [selectedExpiryDate, setSelectedExpiryDate] = useState<ExpiryDateFilter>("all");

  // Get platform counts for tab labels
  const platformCounts = useMemo(() => getPlatformCounts(markets), [markets]);

  // Filter markets by platform first
  const filteredByPlatform = useMemo(
    () => filterByPlatform(markets, activePlatform),
    [markets, activePlatform]
  );

  // Get expiry date tabs from platform-filtered markets
  const expiryDateTabs = useMemo(
    () => getExpiryDateTabs(filteredByPlatform),
    [filteredByPlatform]
  );

  // Get expiry date counts
  const expiryDateCounts = useMemo(
    () => getExpiryDateCounts(filteredByPlatform),
    [filteredByPlatform]
  );

  // Compute effective expiry date (fall back to "all" if selected date no longer exists)
  const activeExpiryDate = useMemo(() => {
    if (selectedExpiryDate === "all") return "all";
    if (expiryDateCounts[selectedExpiryDate]) return selectedExpiryDate;
    return "all";
  }, [selectedExpiryDate, expiryDateCounts]);

  // Then filter by expiry date
  const filteredMarkets = useMemo(
    () => filterByExpiryDate(filteredByPlatform, activeExpiryDate),
    [filteredByPlatform, activeExpiryDate]
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>{asset} Market Analysis</CardTitle>
        <span className="text-xs text-foreground-subtle font-mono" data-numeric>
          Current: {formatStrike(currentPrice, asset)}
        </span>
      </CardHeader>

      {/* Chart Type Tabs */}
      <div className="flex gap-1 px-4 border-b border-border-subtle">
        {chartTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveChart(tab.id)}
            className={cn(
              "px-3 py-2 text-sm font-medium transition-colors",
              "border-b-2 -mb-px",
              activeChart === tab.id
                ? "border-accent text-foreground"
                : "border-transparent text-foreground-muted hover:text-foreground"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Platform Filter Tabs */}
      <div className="flex gap-2 px-4 py-2 bg-background-elevated/50">
        {platformTabs.map((tab) => {
          const count = platformCounts[tab.id];
          const isDisabled = count === 0 && tab.id !== "all";

          return (
            <button
              key={tab.id}
              onClick={() => !isDisabled && setActivePlatform(tab.id)}
              disabled={isDisabled}
              className={cn(
                "px-2.5 py-1 text-xs font-medium rounded-md transition-colors",
                activePlatform === tab.id
                  ? "bg-accent/20 text-accent"
                  : isDisabled
                    ? "text-foreground-subtle/50 cursor-not-allowed"
                    : "text-foreground-muted hover:text-foreground hover:bg-background-elevated"
              )}
            >
              {tab.label}
              <span className="ml-1 opacity-70">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Expiry Date Filter Tabs */}
      {expiryDateTabs.length > 0 && (
        <div className="flex flex-wrap gap-2 px-4 py-2 border-t border-border-subtle/50">
          <button
            onClick={() => setSelectedExpiryDate("all")}
            className={cn(
              "px-2.5 py-1 text-xs font-medium rounded-md transition-colors",
              activeExpiryDate === "all"
                ? "bg-accent/20 text-accent"
                : "text-foreground-muted hover:text-foreground hover:bg-background-elevated"
            )}
          >
            All Dates
            <span className="ml-1 opacity-70">({expiryDateCounts.all})</span>
          </button>
          {expiryDateTabs.map((tab) => {
            const count = expiryDateCounts[tab.id] || 0;
            const isDisabled = count === 0;

            return (
              <button
                key={tab.id}
                onClick={() => !isDisabled && setSelectedExpiryDate(tab.id)}
                disabled={isDisabled}
                className={cn(
                  "px-2.5 py-1 text-xs font-medium rounded-md transition-colors",
                  activeExpiryDate === tab.id
                    ? "bg-accent/20 text-accent"
                    : isDisabled
                      ? "text-foreground-subtle/50 cursor-not-allowed"
                      : "text-foreground-muted hover:text-foreground hover:bg-background-elevated"
                )}
              >
                {tab.label}
                <span className="ml-1 opacity-70">({count})</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Chart Content */}
      <div className="p-4">
        {filteredMarkets.length === 0 ? (
          <div className="h-48 flex items-center justify-center text-foreground-muted text-sm">
            No markets available for this selection
          </div>
        ) : (
          <>
            {activeChart === "targets" && (
              <PriceTargetChart
                markets={filteredMarkets}
                asset={asset}
                currentPrice={currentPrice}
              />
            )}
            {activeChart === "distribution" && (
              <DistributionChart
                markets={filteredMarkets}
                asset={asset}
                currentPrice={currentPrice}
              />
            )}
            {activeChart === "volume" && (
              <VolumeChart
                markets={filteredMarkets}
                asset={asset}
                currentPrice={currentPrice}
              />
            )}
          </>
        )}
      </div>
    </Card>
  );
}
