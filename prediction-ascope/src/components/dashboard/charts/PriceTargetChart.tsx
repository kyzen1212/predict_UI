"use client";

import { formatStrike, formatProbability, formatVolume } from "@/lib/utils";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
} from "recharts";
import { BaseChartProps, PriceTargetDataPoint } from "./types";
import { transformToPriceTargetData, CHART_COLORS, CHART_MARGINS } from "./chartUtils";

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ payload: PriceTargetDataPoint }>;
}

function PriceTargetTooltip({ active, payload }: TooltipProps) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-background-elevated border border-border rounded-md p-2 text-xs">
        <div className="font-medium mb-1">{data.strikeLabel}</div>
        <div className="text-foreground-muted">
          Probability:{" "}
          <span className="font-mono text-foreground">
            {formatProbability(data.probability)}
          </span>
        </div>
        <div className="text-foreground-muted">
          Volume:{" "}
          <span className="font-mono text-foreground">
            {formatVolume(data.volume)}
          </span>
        </div>
        {data.marketCount > 1 && (
          <div className="text-foreground-subtle mt-1 text-[10px]">
            {data.marketCount} markets aggregated
          </div>
        )}
      </div>
    );
  }
  return null;
}

interface SingleChartProps {
  data: PriceTargetDataPoint[];
  direction: "above" | "below";
  currentPrice: number;
  asset: "BTC" | "ETH";
}

function SinglePriceTargetChart({ data, direction, currentPrice, asset }: SingleChartProps) {
  const isAbove = direction === "above";
  const color = isAbove ? CHART_COLORS.bullish : CHART_COLORS.bearish;
  const title = isAbove ? "Price Above Strikes" : "Price Below Strikes";
  const description = isAbove
    ? "Probability price ends above each level"
    : "Probability price ends below each level";

  if (data.length === 0) {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h4 className={`text-sm font-medium ${isAbove ? "text-sentiment-bullish" : "text-sentiment-bearish"}`}>
            {title}
          </h4>
        </div>
        <div className="h-40 flex items-center justify-center text-foreground-muted text-sm border border-border-subtle rounded-md">
          No {direction} markets available
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h4 className={`text-sm font-medium ${isAbove ? "text-sentiment-bullish" : "text-sentiment-bearish"}`}>
          {title}
        </h4>
        <span className="text-xs text-foreground-subtle">{description}</span>
      </div>
      <div className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={CHART_MARGINS}>
            <XAxis
              dataKey="strikeLabel"
              tick={{ fill: CHART_COLORS.text, fontSize: 10 }}
              tickLine={{ stroke: CHART_COLORS.grid }}
              axisLine={{ stroke: CHART_COLORS.grid }}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fill: CHART_COLORS.text, fontSize: 10 }}
              tickLine={{ stroke: CHART_COLORS.grid }}
              axisLine={{ stroke: CHART_COLORS.grid }}
              tickFormatter={(value) => `${(value * 100).toFixed(0)}%`}
              domain={[0, 1]}
            />
            <Tooltip content={<PriceTargetTooltip />} cursor={{ fill: "#1f1f23" }} />
            <ReferenceLine y={0.5} stroke={CHART_COLORS.grid} strokeDasharray="3 3" />
            <ReferenceLine
              x={formatStrike(currentPrice, asset)}
              stroke={CHART_COLORS.accent}
              strokeDasharray="5 5"
              strokeWidth={2}
            />
            <Bar
              dataKey="probability"
              fill={color}
              fillOpacity={0.8}
              radius={[2, 2, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function PriceTargetChart({ markets, asset, currentPrice }: BaseChartProps) {
  const aboveData = transformToPriceTargetData(markets, "above", asset);
  const belowData = transformToPriceTargetData(markets, "below", asset);

  return (
    <div className="space-y-6">
      <SinglePriceTargetChart
        data={aboveData}
        direction="above"
        currentPrice={currentPrice}
        asset={asset}
      />
      <SinglePriceTargetChart
        data={belowData}
        direction="below"
        currentPrice={currentPrice}
        asset={asset}
      />
    </div>
  );
}
