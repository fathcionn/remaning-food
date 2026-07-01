"use client";

import { Check, Store, TrendingUp } from "lucide-react";

import { useI18n } from "@/components/providers/LocaleProvider";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { Reveal } from "@/components/ui/Reveal";
import { Eyebrow, Section } from "@/components/ui/Section";

const BARS = [42, 64, 50, 78, 58, 90, 72];

export function RestaurantsTeaser() {
  const { t, m } = useI18n();
  const bullets: string[] = m.restaurantsTeaser.bullets;

  return (
    <Section id="restaurants-teaser">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <Reveal direction="left">
          <div className="flex flex-col items-start gap-6">
            <Eyebrow>{t("restaurantsTeaser.eyebrow")}</Eyebrow>
            <h2 className="font-display text-3xl font-bold tracking-tight text-fg sm:text-4xl md:text-5xl">
              {t("restaurantsTeaser.title")}
            </h2>
            <p className="text-base leading-relaxed text-muted sm:text-lg">
              {t("restaurantsTeaser.subtitle")}
            </p>
            <ul className="flex flex-col gap-3">
              {bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-3 text-fg">
                  <span
                    className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-leaf-500/15 text-leaf-700 dark:text-leaf-400"
                    aria-hidden
                  >
                    <Check className="h-4 w-4" />
                  </span>
                  <span className="text-[15px] leading-relaxed text-muted">{bullet}</span>
                </li>
              ))}
            </ul>
            <Button href="/restaurants" size="lg">
              {t("restaurantsTeaser.cta")}
            </Button>
          </div>
        </Reveal>

        <Reveal direction="right">
          <GlassCard className="relative overflow-hidden p-7 sm:p-8">
            <div
              className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-500/20 blur-3xl"
              aria-hidden
            />

            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 text-white shadow-soft"
                  aria-hidden
                >
                  <Store className="h-5 w-5" />
                </span>
                <span className="font-display text-sm font-semibold text-fg">
                  {t("restaurantsTeaser.dashboardLabel")}
                </span>
              </div>
              <span className="flex items-center gap-1 rounded-full bg-leaf-500/15 px-2.5 py-1 text-xs font-semibold text-leaf-700 dark:text-leaf-400">
                <TrendingUp className="h-3.5 w-3.5" aria-hidden />
                +18%
              </span>
            </div>

            <div className="relative mt-6 grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-line bg-surface/60 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-subtle">
                  {t("restaurantsTeaser.todayRescued")}
                </p>
                <p className="mt-1 font-display text-3xl font-bold text-fg">24</p>
              </div>
              <div className="rounded-2xl border border-line bg-surface/60 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-subtle">
                  {t("restaurantsTeaser.revenue")}
                </p>
                <p className="mt-1 font-display text-3xl font-bold text-brand-700 dark:text-brand-300">
                  ₺1.840
                </p>
              </div>
            </div>

            <div className="relative mt-6 flex h-32 items-end gap-2.5" aria-hidden>
              {BARS.map((height, index) => (
                <div
                  key={index}
                  className="flex-1 rounded-t-lg bg-gradient-to-t from-brand-500 to-brand-300 shadow-[0_4px_16px_-6px_rgba(242,62,0,0.5)] transition-[height] duration-500"
                  style={{ height: `${height}%` }}
                />
              ))}
            </div>
          </GlassCard>
        </Reveal>
      </div>
    </Section>
  );
}
