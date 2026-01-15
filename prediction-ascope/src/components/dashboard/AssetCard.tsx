import { AssetData, AssetType } from "@/lib/types";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { SentimentBadge } from "@/components/ui/Badge";
import { formatPrice, formatPercentage } from "@/lib/utils";
import { CurrencyBtc, CurrencyEth } from "@phosphor-icons/react/dist/ssr";

interface AssetCardProps {
  asset: AssetType;
  data: AssetData;
}

export function AssetCard({ asset, data }: AssetCardProps) {
  const Icon = asset === "BTC" ? CurrencyBtc : CurrencyEth;
  const isPositive = data.change24h >= 0;

  return (
    <Card className="animate-slide-up">
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded bg-foreground-subtle/10">
            <Icon size={18} weight="bold" className="text-foreground-muted" />
          </div>
          <CardTitle>{asset}</CardTitle>
        </div>
        <SentimentBadge sentiment={data.sentiment} size="sm" />
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-3 mb-2">
          <span
            className="text-2xl sm:text-3xl font-semibold tracking-tight font-mono"
            data-numeric
          >
            {formatPrice(data.currentPrice, asset)}
          </span>
          <span
            className={`text-sm font-medium font-mono ${
              isPositive ? "text-sentiment-bullish" : "text-sentiment-bearish"
            }`}
            data-numeric
          >
            {formatPercentage(data.change24h)}
          </span>
        </div>
        <p className="text-sm text-foreground-muted">
          {data.summary}
        </p>
      </CardContent>
    </Card>
  );
}
