import { BrainIcon, XIcon, ZapIcon } from "lucide-react";
import type { PoiseCue } from "@/hooks/usePoiseCoach";

interface Props {
  cue: PoiseCue;
  state?: "ready" | "processing" | "disconnected" | "connecting";
  onDismiss: () => void;
}

export function PoiseCueOverlay({ cue, onDismiss }: Props) {
  return (
    <div className="absolute bottom-full left-0 right-0 mb-2 mx-2 z-50">
      <div className="bg-background border border-border rounded-lg shadow-lg p-3 space-y-2">
        {/* Header row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ZapIcon className="h-3 w-3 text-yellow-500" />
            <span className="font-medium uppercase tracking-wide text-[10px]">
              {cue.question_type || "poise"}
            </span>
          </div>
          <button
            onClick={onDismiss}
            className="text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Dismiss cue"
          >
            <XIcon className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Headline */}
        <p className="text-sm font-semibold leading-snug">{cue.headline}</p>

        {/* Bullets */}
        <ul className="space-y-1">
          {cue.bullets.map((b, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
              <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />
              {b}
            </li>
          ))}
        </ul>

        {/* Anchor chip */}
        {cue.anchor && (
          <div className="pt-1">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-medium">
              <BrainIcon className="h-2.5 w-2.5" />
              {cue.anchor}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

interface StatusBadgeProps {
  state: "ready" | "processing" | "disconnected" | "connecting";
  isEnabled: boolean;
  onToggle: () => void;
}

export function PoiseStatusBadge({ state, isEnabled, onToggle }: StatusBadgeProps) {
  const label = !isEnabled
    ? "Poise"
    : state === "processing"
    ? "Thinking…"
    : state === "ready"
    ? "Poise ●"
    : state === "connecting"
    ? "Connecting…"
    : "Poise (offline)";

  return (
    <button
      onClick={onToggle}
      title={isEnabled ? "Disable Poise coaching" : "Enable Poise coaching"}
      className={`flex items-center gap-1.5 px-2 py-1 rounded text-[11px] font-medium transition-colors ${
        isEnabled && state === "ready"
          ? "bg-primary/10 text-primary hover:bg-primary/20"
          : isEnabled && state === "processing"
          ? "bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20"
          : isEnabled
          ? "bg-muted text-muted-foreground hover:bg-muted/80"
          : "text-muted-foreground hover:text-foreground hover:bg-muted"
      }`}
    >
      <ZapIcon className="h-3 w-3" />
      {label}
    </button>
  );
}
