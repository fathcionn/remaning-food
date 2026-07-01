"use client";

import { Globe } from "lucide-react";

import { useI18n } from "@/components/providers/LocaleProvider";

export function LangSwitcher() {
  const { locale, setLocale, t } = useI18n();
  const other = locale === "tr" ? "en" : "tr";
  return (
    <button
      type="button"
      onClick={() => setLocale(other)}
      aria-label={t("nav.langSwitch")}
      className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line bg-surface/70 px-3 text-sm font-semibold text-fg backdrop-blur transition hover:bg-surface"
    >
      <Globe className="h-4 w-4" />
      {locale.toUpperCase()}
    </button>
  );
}
