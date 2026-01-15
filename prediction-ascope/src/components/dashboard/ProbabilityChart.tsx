"use client";

import { Market, AssetType } from "@/lib/types";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { formatStrike, formatProbability } from "@/lib/utils";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  ReferenceLine,
} from "recharts";

interface ProbabilityChartProps {
  markets: Market[];
  asset: AssetType;
  currentPrice: number;
}

interface ChartDataPoint {
  strike: number;
  strikeLabel: string;
  probability: number;
  direction: "above" | "below";
}

export function ProbabilityChart({
  markets,
  asset,
  currentPrice,
}: ProbabilityChartProps) {
  const chartData: ChartDataPoint[] = markets
    .map((market) => ({
      strike: market.strike,
      strikeLabel: formatStrike(market.strike, asset),
      probability: market.probability,
      direction: market.direction,
    }))
    .sort((a, b) => a.strike - b.strike);

  const CustomTooltip = ({
    active,
    payload,
  }: {
    active?: boolean;
    payload?: Array<{ payload: ChartDataPoint }>;
  }) => {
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
            Direction:{" "}
            <span className="text-foreground capitalize">{data.direction}</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{asset} Probability by Strike</CardTitle>
        <span className="text-xs text-foreground-subtle font-mono" data-numeric>
          Current: {formatStrike(currentPrice, asset)}
        </span>
      </CardHeader>
      <div className="h-48 sm:h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
          >
            <XAxis
              dataKey="strikeLabel"
              tick={{ fill: "#a1a1aa", fontSize: 10 }}
              tickLine={{ stroke: "#27272a" }}
              axisLine={{ stroke: "#27272a" }}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fill: "#a1a1aa", fontSize: 10 }}
              tickLine={{ stroke: "#27272a" }}
              axisLine={{ stroke: "#27272a" }}
              tickFormatter={(value) => `${(value * 100).toFixed(0)}%`}
              domain={[0, 1]}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "#1f1f23" }} />
            <ReferenceLine y={0.5} stroke="#27272a" strokeDasharray="3 3" />
            <Bar dataKey="probability" radius={[2, 2, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={
                    entry.direction === "above"
                      ? "var(--chart-bullish)"
                      : "var(--chart-bearish)"
                  }
                  fillOpacity={0.8}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
