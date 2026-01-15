import { StrikeRange, AssetType } from "@/lib/types";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { DirectionBadge } from "@/components/ui/Badge";
import { formatVolume, formatProbability } from "@/lib/utils";
import { CaretRight } from "@phosphor-icons/react/dist/ssr";

interface StrikeRangeGroupProps {
  ranges: StrikeRange[];
  asset: AssetType;
}

export function StrikeRangeGroup({ ranges, asset }: StrikeRangeGroupProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{asset} Strike Ranges</CardTitle>
        <span className="text-xs text-foreground-subtle">
          {ranges.reduce((sum, r) => sum + r.marketCount, 0)} markets
        </span>
      </CardHeader>
      <div className="space-y-1">
        {ranges.map((range) => (
          <div
            key={range.rangeLabel}
            className="flex items-center justify-between p-2 rounded hover:bg-background-elevated transition-colors duration-150"
          >
            <div className="flex items-center gap-3">
              <CaretRight
                size={12}
                className="text-foreground-subtle flex-shrink-0"
              />
              <div>
                <span className="text-sm font-medium">{range.rangeLabel}</span>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[11px] text-foreground-subtle">
                    {range.marketCount} market
                    {range.marketCount !== 1 ? "s" : ""}
                  </span>
                  <DirectionBadge direction={range.dominantDirection} />
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm font-mono" data-numeric>
                {formatProbability(range.avgProbability)}
              </div>
              <div className="text-[11px] text-foreground-subtle font-mono" data-numeric>
                {formatVolume(range.totalVolume)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
