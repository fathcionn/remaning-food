import { cn } from "@/lib/cn";

// Frosted, softly-bordered surface used across feature/category/testimonial tiles.
export function GlassCard({
  className,
  children,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "glass rounded-3xl p-6 shadow-soft transition-colors",
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
