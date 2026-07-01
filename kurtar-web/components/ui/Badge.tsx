import { cn } from "@/lib/cn";

export function Badge({
  children,
  className,
  tone = "brand",
}: {
  children: React.ReactNode;
  className?: string;
  tone?: "brand" | "leaf" | "neutral";
}) {
  const tones = {
    brand:
      "border-brand-500/20 bg-brand-500/10 text-brand-700 dark:text-brand-300",
    leaf: "border-leaf-500/20 bg-leaf-500/10 text-leaf-700 dark:text-leaf-400",
    neutral: "border-line bg-surface/70 text-muted",
  } as const;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
