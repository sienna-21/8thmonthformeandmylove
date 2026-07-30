import { cn } from "@/lib/utils";

interface Props {
  src?: string;
  alt: string;
  className?: string;
  label?: string;
}

/** Photo slot: drop a real image into `src` later — the frame keeps the same aura. */
export function PhotoFrame({ src, alt, className, label = "photo" }: Props) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[inherit] bg-[radial-gradient(120%_120%_at_30%_10%,rgba(120,110,190,0.35),rgba(10,14,30,0.92))]",
        className,
      )}
    >
      {src ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <span className="display text-[0.62rem] tracking-[0.4em] text-silver/40 uppercase">
            {label}
          </span>
        </div>
      )}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(5,7,15,0.7))]" />
      <div className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-silver/10 ring-inset" />
    </div>
  );
}