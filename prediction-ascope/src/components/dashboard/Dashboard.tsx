"use client";

import { MarketData } from "@/lib/types";
import { useMarketData } from "@/hooks/useMarketData";
import { groupMarketsByStrikeRange } from "@/lib/utils";
import { Header } from "@/components/layout/Header";
import { Container } from "@/components/layout/Container";
import { NarrativeHero } from "./NarrativeHero";
import { OverallSentiment } from "./OverallSentiment";
import { AssetCard } from "./AssetCard";
import { KeyMetrics } from "./KeyMetrics";
import { ChartContainer } from "./charts";
import { StrikeRangeGroup } from "./StrikeRangeGroup";

interface DashboardProps {
  initialData: MarketData;
}

export function Dashboard({ initialData }: DashboardProps) {
  const { data, isRefreshing } = useMarketData(initialData);

  const btcRanges = groupMarketsByStrikeRange(
    data.data.assets.BTC.keyMarkets,
    "BTC"
  );
  const ethRanges = groupMarketsByStrikeRange(
    data.data.assets.ETH.keyMarkets,
    "ETH"
  );

  return (
    <div className={isRefreshing ? "opacity-95" : ""}>
      <Header lastUpdated={data.timestamp} />
      <Container>
        <div className="space-y-6">
          {/* Hero: AI Narrative */}
          <NarrativeHero
            narrative={data.data.narrative}
            timestamp={data.timestamp}
          />

          {/* Overall Sentiment */}
          <OverallSentiment
            sentiment={data.data.overallSentiment}
            confidence={data.data.confidenceLevel}
          />

          {/* Asset Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AssetCard asset="BTC" data={data.data.assets.BTC} />
            <AssetCard asset="ETH" data={data.data.assets.ETH} />
          </div>

          {/* Key Metrics */}
          <KeyMetrics
            metadata={data.data.metadata}
            btcMarketCount={data.data.assets.BTC.keyMarkets?.length ?? 0}
            ethMarketCount={data.data.assets.ETH.keyMarkets?.length ?? 0}
          />

          {/* Market Analysis Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ChartContainer
              markets={data.data.assets.BTC.keyMarkets}
              asset="BTC"
              currentPrice={data.data.assets.BTC.currentPrice}
            />
            <ChartContainer
              markets={data.data.assets.ETH.keyMarkets}
              asset="ETH"
              currentPrice={data.data.assets.ETH.currentPrice}
            />
          </div>

          {/* Strike Range Groups */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <StrikeRangeGroup ranges={btcRanges} asset="BTC" />
            <StrikeRangeGroup ranges={ethRanges} asset="ETH" />
          </div>
        </div>
      </Container>
    </div>
  );
}
