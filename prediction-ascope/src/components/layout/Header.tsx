import { ArrowsClockwise } from "@phosphor-icons/react/dist/ssr";
import { formatRelativeTime } from "@/lib/utils";

interface HeaderProps {
  lastUpdated: string;
}

export function Header({ lastUpdated }: HeaderProps) {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-14 items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-semibold tracking-tight">
              Prediction Ascope
            </h1>
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 text-[10px] font-medium text-foreground-subtle bg-foreground-subtle/10 rounded uppercase tracking-wider">
              Beta
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm text-foreground-muted">
            <ArrowsClockwise size={14} className="text-foreground-subtle" />
            <span className="font-mono text-xs">
              {formatRelativeTime(lastUpdated)}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
