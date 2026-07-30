import { cn } from "@/lib/utils";

interface Props {
  size?: number;
  className?: string;
  delay?: number;
  tone?: "silver" | "pink";
}

/** A four-point sparkle with a soft bloom — used instead of plain dots. */
export function Sparkle({ size = 22, className, delay = 0, tone = "silver" }: Props) {
  const core = tone === "pink" ? "rgba(255,214,232,1)" : "rgba(238,242,255,1)";
  const aura = tone === "pink" ? "rgba(255,170,205,0.85)" : "rgba(186,170,255,0.75)";
  return (
    <span
      aria-hidden
      className={cn("sparkle pointer-events-none relative block", className)}
      style={{ width: size, height: size, animationDelay: `${delay}s` }}
    >
      <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
        <defs>
          <radialGradient id={`sg-${tone}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={core} stopOpacity="0.85" />
            <stop offset="45%" stopColor={aura} stopOpacity="0.28" />
            <stop offset="100%" stopColor={aura} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="46" fill={`url(#sg-${tone})`} />
        <path
          d="M50 2C52 30 70 48 98 50C70 52 52 70 50 98C48 70 30 52 2 50C30 48 48 30 50 2Z"
          fill={core}
          opacity="0.95"
        />
        <path
          d="M50 26C51 44 56 49 74 50C56 51 51 56 50 74C49 56 44 51 26 50C44 49 49 44 50 26Z"
          fill="#fff"
        />
      </svg>
    </span>
  );
}