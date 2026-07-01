"use client";

import { Moon, Sun } from "lucide-react";

import { useI18n } from "@/components/providers/LocaleProvider";
import { useTheme } from "@/components/providers/ThemeProvider";

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={t("nav.themeToggle")}
      className="grid h-10 w-10 place-items-center rounded-full border border-line bg-surface/70 text-fg backdrop-blur transition hover:bg-surface"
    >
      {theme === "dark" ? (
        <Sun className="h-[18px] w-[18px]" />
      ) : (
        <Moon className="h-[18px] w-[18px]" />
      )}
    </button>
  );
}
