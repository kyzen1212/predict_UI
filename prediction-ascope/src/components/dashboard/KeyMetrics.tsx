import { Metadata } from "@/lib/types";
import { formatHoursToExpiry } from "@/lib/utils";
import {
  ChartBar,
  Clock,
  Target,
  Pulse,
} from "@phosphor-icons/react/dist/ssr";

interface KeyMetricsProps {
  metadata: Metadata;
  btcMarketCount: number;
  ethMarketCount: number;
}

export function KeyMetrics({
  metadata,
  btcMarketCount,
  ethMarketCount,
}: KeyMetricsProps) {
  const metrics = [
    {
      label: "Total Markets",
      value: metadata.marketsAnalyzed,
      icon: ChartBar,
      format: (v: number) => v?.toString() ?? "0",
    },
    {
      label: "BTC Markets",
      value: btcMarketCount,
      icon: Target,
      format: (v: number) => v?.toString() ?? "0",
    },
    {
      label: "ETH Markets",
      value: ethMarketCount,
      icon: Pulse,
      format: (v: number) => v?.toString() ?? "0",
    },
    {
      label: "Avg Expiry",
      value: metadata.marketContext?.averageHoursToExpiry ?? 0,
      icon: Clock,
      format: formatHoursToExpiry,
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {metrics.map((metric) => (
        <div
          key={metric.label}
          className="bg-background-card border border-border rounded-md p-3 animate-slide-up"
        >
          <div className="flex items-center gap-2 mb-1">
            <metric.icon size={14} className="text-foreground-subtle" />
            <span className="text-[11px] text-foreground-subtle uppercase tracking-wider">
              {metric.label}
            </span>
          </div>
          <span className="text-xl font-semibold font-mono" data-numeric>
            {metric.format(metric.value)}
          </span>
        </div>
      ))}
    </div>
  );
}
