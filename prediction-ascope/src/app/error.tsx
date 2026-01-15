"use client";

import { useEffect } from "react";
import { Container } from "@/components/layout/Container";
import { Card } from "@/components/ui/Card";
import { WarningCircle, ArrowClockwise } from "@phosphor-icons/react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Dashboard error:", error);
  }, [error]);

  return (
    <div>
      <header className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-14 items-center">
            <h1 className="text-lg font-semibold tracking-tight">
              Prediction Ascope
            </h1>
          </div>
        </div>
      </header>

      <Container>
        <Card className="max-w-md mx-auto mt-12 text-center">
          <div className="flex flex-col items-center py-6">
            <div className="p-3 rounded-full bg-sentiment-bearish/10 mb-4">
              <WarningCircle
                size={32}
                weight="fill"
                className="text-sentiment-bearish"
              />
            </div>
            <h2 className="text-lg font-semibold mb-2">
              Failed to Load Market Data
            </h2>
            <p className="text-sm text-foreground-muted mb-6">
              We couldn&apos;t fetch the latest prediction market data. This
              might be a temporary issue.
            </p>
            <button
              onClick={reset}
              className="inline-flex items-center gap-2 px-4 py-2 bg-accent text-white text-sm font-medium rounded-md hover:bg-accent/90 transition-colors"
            >
              <ArrowClockwise size={16} />
              Try Again
            </button>
          </div>
        </Card>
      </Container>
    </div>
  );
}
