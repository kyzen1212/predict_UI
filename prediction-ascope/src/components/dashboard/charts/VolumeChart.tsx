"use client";

import { formatStrike, formatVolume } from "@/lib/utils";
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
import { BaseChartProps, VolumeDataPoint } from "./types";
import { transformToVolumeData, CHART_COLORS, CHART_MARGINS } from "./chartUtils";

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ payload: VolumeDataPoint }>;
}

function VolumeTooltip({ active, payload }: TooltipProps) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-background-elevated border border-border rounded-md p-2 text-xs">
        <div className="font-medium mb-1">{data.strikeLabel}</div>
        <div className="text-foreground-muted">
          Volume:{" "}
          <span className="font-mono text-foreground">
            {formatVolume(data.volume)}
          </span>
        </div>
        <div className="text-foreground-muted">
          Direction:{" "}
          <span className={`capitalize ${data.direction === "above" ? "text-sentiment-bullish" : "text-sentiment-bearish"}`}>
            {data.direction}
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

export function VolumeChart({ markets, asset, currentPrice }: BaseChartProps) {
  const volumeData = transformToVolumeData(markets, asset);

  if (volumeData.length === 0) {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-medium text-foreground">Market Activity by Strike</h4>
          <span className="text-xs text-foreground-subtle">Trading volume concentration</span>
        </div>
        <div className="h-48 flex items-center justify-center text-foreground-muted text-sm border border-border-subtle rounded-md">
          No volume data available
        </div>
      </div>
    );
  }

  // Calculate total volume for context
  const totalVolume = volumeData.reduce((sum, d) => sum + d.volume, 0);
  const aboveVolume = volumeData
    .filter((d) => d.direction === "above")
    .reduce((sum, d) => sum + d.volume, 0);
  const belowVolume = totalVolume - aboveVolume;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-foreground">Market Activity by Strike</h4>
        <span className="text-xs text-foreground-subtle">Trading volume concentration</span>
      </div>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={volumeData} margin={CHART_MARGINS}>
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
              tickFormatter={(v) => formatVolume(v)}
            />
            <Tooltip content={<VolumeTooltip />} cursor={{ fill: "#1f1f23" }} />
            <ReferenceLine
              x={formatStrike(currentPrice, asset)}
              stroke={CHART_COLORS.accent}
              strokeDasharray="5 5"
              strokeWidth={2}
            />
            <Bar dataKey="volume" radius={[2, 2, 0, 0]}>
              {volumeData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={
                    entry.direction === "above"
                      ? CHART_COLORS.bullish
                      : CHART_COLORS.bearish
                  }
                  fillOpacity={0.7}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="flex justify-center gap-6 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm bg-sentiment-bullish opacity-70" />
          <span className="text-foreground-muted">
            Above: <span className="font-mono text-foreground">{formatVolume(aboveVolume)}</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm bg-sentiment-bearish opacity-70" />
          <span className="text-foreground-muted">
            Below: <span className="font-mono text-foreground">{formatVolume(belowVolume)}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
