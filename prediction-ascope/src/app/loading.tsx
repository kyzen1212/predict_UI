import { Container } from "@/components/layout/Container";
import { Skeleton, SkeletonCard, SkeletonChart } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div>
      {/* Header skeleton */}
      <header className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-14 items-center justify-between">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-20" />
          </div>
        </div>
      </header>

      <Container>
        <div className="space-y-6">
          {/* Hero skeleton */}
          <div className="rounded-md border border-border border-l-2 border-l-accent bg-background-card p-6">
            <div className="flex items-start gap-3">
              <Skeleton className="h-10 w-10 rounded-md flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-3/4" />
              </div>
            </div>
          </div>

          {/* Sentiment skeleton */}
          <SkeletonCard className="py-6" />

          {/* Asset cards skeleton */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SkeletonCard />
            <SkeletonCard />
          </div>

          {/* Metrics skeleton */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="bg-background-card border border-border rounded-md p-3"
              >
                <Skeleton className="h-3 w-16 mb-2" />
                <Skeleton className="h-6 w-12" />
              </div>
            ))}
          </div>

          {/* Charts skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SkeletonChart />
            <SkeletonChart />
          </div>

          {/* Strike ranges skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SkeletonCard className="h-64" />
            <SkeletonCard className="h-64" />
          </div>
        </div>
      </Container>
    </div>
  );
}
