import Link from "next/link";

import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost";
type Size = "sm" | "md" | "lg";

export interface ButtonProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  href?: string;
  children: React.ReactNode;
  onClick?: React.MouseEventHandler<HTMLElement>;
  type?: "button" | "submit";
  target?: string;
  rel?: string;
  disabled?: boolean;
  "aria-label"?: string;
}

const base =
  "inline-flex items-center justify-center gap-2 font-semibold transition-[transform,box-shadow,background-color] duration-200 will-change-transform hover:-translate-y-0.5 hover:scale-[1.02] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60";

const variants: Record<Variant, string> = {
  primary:
    "bg-gradient-to-br from-brand-400 to-brand-600 text-white shadow-[0_10px_30px_-8px_rgba(242,62,0,0.55)] hover:shadow-[0_16px_44px_-8px_rgba(242,62,0,0.65)]",
  secondary: "border border-line bg-surface/80 text-fg backdrop-blur hover:bg-surface",
  ghost: "text-fg hover:bg-fg/5",
};

const sizes: Record<Size, string> = {
  sm: "h-10 rounded-xl px-4 text-sm",
  md: "h-12 rounded-2xl px-6 text-[15px]",
  lg: "h-14 rounded-2xl px-8 text-base",
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  href,
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  const cls = cn(base, variants[variant], sizes[size], className);

  if (href) {
    if (href.startsWith("http") || href.startsWith("mailto:")) {
      return (
        <a href={href} className={cls} {...rest}>
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={cls} {...rest}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={cls} {...rest}>
      {children}
    </button>
  );
}
