"use client";

import { formatStrike } from "@/lib/utils";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  Cell,
} from "recharts";
import { BaseChartProps, DistributionDataPoint } from "./types";
import { transformToDistributionData, CHART_COLORS, CHART_MARGINS } from "./chartUtils";

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ payload: DistributionDataPoint }>;
}

function DistributionTooltip({ active, payload }: TooltipProps) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-background-elevated border border-border rounded-md p-2 text-xs">
        <div className="font-medium mb-1">{data.rangeLabel}</div>
        <div className="text-foreground-muted">
          Probability:{" "}
          <span className="font-mono text-foreground">
            {(data.probability * 100).toFixed(1)}%
          </span>
        </div>
      </div>
    );
  }
  return null;
}

export function DistributionChart({ markets, asset, currentPrice }: BaseChartProps) {
  const distributionData = transformToDistributionData(markets, asset);

  if (distributionData.length === 0) {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-medium text-foreground">Implied Price Distribution</h4>
          <span className="text-xs text-foreground-subtle">Where the market thinks price will land</span>
        </div>
        <div className="h-48 flex items-center justify-center text-foreground-muted text-sm border border-border-subtle rounded-md">
          Insufficient data for distribution (need 2+ above strikes)
        </div>
      </div>
    );
  }

  // Find the peak (most likely range)
  const peak = distributionData.reduce((max, d) =>
    d.probability > max.probability ? d : max
  );

  // Find which bar contains the current price
  const currentPriceRangeIndex = distributionData.findIndex(
    (d) => currentPrice >= d.rangeStart && currentPrice < d.rangeEnd
  );

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-foreground">Implied Price Distribution</h4>
        <span className="text-xs text-foreground-subtle">Where the market thinks price will land</span>
      </div>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={distributionData} margin={CHART_MARGINS}>
            <XAxis
              dataKey="rangeLabel"
              tick={{ fill: CHART_COLORS.text, fontSize: 9 }}
              tickLine={{ stroke: CHART_COLORS.grid }}
              axisLine={{ stroke: CHART_COLORS.grid }}
              interval={0}
              angle={-20}
              textAnchor="end"
              height={50}
            />
            <YAxis
              tick={{ fill: CHART_COLORS.text, fontSize: 10 }}
              tickLine={{ stroke: CHART_COLORS.grid }}
              axisLine={{ stroke: CHART_COLORS.grid }}
              tickFormatter={(v) => `${(v * 100).toFixed(0)}%`}
            />
            <Tooltip content={<DistributionTooltip />} cursor={{ fill: "#1f1f23" }} />
            <Bar dataKey="probability" radius={[2, 2, 0, 0]}>
              {distributionData.map((entry, index) => {
                // Highlight the peak range
                const isPeak = entry === peak;
                // Highlight range containing current price
                const isCurrentRange = index === currentPriceRangeIndex;

                return (
                  <Cell
                    key={`cell-${index}`}
                    fill={isPeak ? CHART_COLORS.accent : CHART_COLORS.bullish}
                    fillOpacity={isCurrentRange ? 1 : isPeak ? 0.9 : 0.6}
                    stroke={isCurrentRange ? CHART_COLORS.accent : "none"}
                    strokeWidth={isCurrentRange ? 2 : 0}
                  />
                );
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-wrap justify-center gap-4 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: CHART_COLORS.accent }} />
          <span className="text-foreground-muted">
            Most likely: <span className="font-mono text-foreground">{peak.rangeLabel}</span>
            {" "}({(peak.probability * 100).toFixed(1)}%)
          </span>
        </div>
        {currentPriceRangeIndex >= 0 && (
          <div className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-sm border-2"
              style={{ borderColor: CHART_COLORS.accent, backgroundColor: CHART_COLORS.bullish }}
            />
            <span className="text-foreground-muted">
              Current price range
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
