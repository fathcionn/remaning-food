"use client";

import { Play } from "lucide-react";

import { useI18n } from "@/components/providers/LocaleProvider";
import { cn } from "@/lib/cn";
import { site } from "@/lib/site";

import { AppleIcon } from "./BrandIcons";

const badge =
  "inline-flex items-center gap-3 rounded-2xl bg-neutral-900 px-5 py-3 text-white transition-transform duration-200 hover:-translate-y-0.5 hover:scale-[1.02] active:scale-[0.98] dark:bg-white dark:text-neutral-900";

// App Store + Google Play badge buttons. Links come from lib/site.ts.
export function AppBadges({ className }: { className?: string }) {
  const { t } = useI18n();
  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      <a href={site.appStoreUrl} target="_blank" rel="noreferrer" className={badge}>
        <AppleIcon className="h-7 w-7" />
        <span className="flex flex-col leading-none">
          <span className="text-[11px] opacity-80">{t("common.downloadOn")}</span>
          <span className="text-lg font-semibold">{t("common.appStore")}</span>
        </span>
      </a>
      <a href={site.playStoreUrl} target="_blank" rel="noreferrer" className={badge}>
        <Play className="h-6 w-6" fill="currentColor" strokeWidth={0} />
        <span className="flex flex-col leading-none">
          <span className="text-[11px] opacity-80">{t("common.getItOn")}</span>
          <span className="text-lg font-semibold">{t("common.googlePlay")}</span>
        </span>
      </a>
    </div>
  );
}
