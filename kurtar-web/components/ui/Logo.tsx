import { ShoppingBag } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/cn";
import { site } from "@/lib/site";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" aria-label={site.name} className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 text-white shadow-[0_6px_18px_-4px_rgba(242,62,0,0.6)]">
        <ShoppingBag className="h-5 w-5" strokeWidth={2.2} />
      </span>
      <span className="font-display text-xl font-bold tracking-tight text-fg">{site.name}</span>
    </Link>
  );
}
