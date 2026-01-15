import { Card } from "@/components/ui/Card";
import { Sparkle } from "@phosphor-icons/react/dist/ssr";

interface NarrativeHeroProps {
  narrative: string;
  timestamp: string;
}

export function NarrativeHero({ narrative, timestamp }: NarrativeHeroProps) {
  return (
    <Card variant="hero" className="animate-fade-in">
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 p-2 rounded-md bg-accent/10">
          <Sparkle size={20} weight="fill" className="text-accent" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <h2 className="text-sm font-medium text-foreground-muted">
              AI Market Analysis
            </h2>
            <span className="text-[10px] text-foreground-subtle font-mono">
              {new Date(timestamp).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
          <p className="text-base sm:text-lg leading-relaxed text-foreground">
            {narrative}
          </p>
        </div>
      </div>
    </Card>
  );
}
