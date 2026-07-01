import { cn } from "@/lib/cn";

// Seamless auto-scrolling row. Children are duplicated and the track translates
// -50%, so the loop is invisible. Pauses on hover.
export function Marquee({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("group relative flex overflow-hidden", className)}>
      <div className="flex min-w-full shrink-0 animate-marquee items-center group-hover:[animation-play-state:paused]">
        {children}
      </div>
      <div
        aria-hidden
        className="flex min-w-full shrink-0 animate-marquee items-center group-hover:[animation-play-state:paused]"
      >
        {children}
      </div>
    </div>
  );
}
