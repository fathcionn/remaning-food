"use client";

import { useI18n } from "@/components/providers/LocaleProvider";
import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/Reveal";
import { Section, SectionHeading } from "@/components/ui/Section";
import { cn } from "@/lib/cn";

type FeatureItem = {
  title: string;
  body: string;
  icon: string;
};

export function Features() {
  const { t, m } = useI18n();
  const items = (m.features?.items ?? []) as FeatureItem[];

  // Asymmetric bento layout: the first tile is large and richer, the rest
  // fill in around it to keep the grid balanced and full.
  const spanFor = (index: number) => {
    if (index === 0) return "sm:col-span-2 lg:col-span-2 lg:row-span-2";
    if (index === 3) return "lg:col-span-2";
    return "";
  };

  return (
    <Section id="features">
      <SectionHeading
        eyebrow={t("features.eyebrow")}
        title={
          <>
            {t("features.title")}{" "}
            <span className="gradient-text">{t("features.titleAccent")}</span>
          </>
        }
        subtitle={t("features.subtitle")}
        align="center"
      />

      <Stagger className="mt-14 grid auto-rows-[minmax(0,1fr)] grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((f, index) => {
          const isHero = index === 0;

          return (
            <StaggerItem key={f.title} className={cn("h-full", spanFor(index))}>
              <GlassCard
                className={cn(
                  "group relative flex h-full flex-col gap-5 overflow-hidden p-7 transition duration-300 hover:-translate-y-1 hover:shadow-soft sm:p-8",
                  isHero && "justify-between",
                )}
              >
                {/* Faint gradient blob — richest on the hero tile. */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute -right-16 -top-16 rounded-full bg-gradient-to-br from-brand-400/30 via-brand-500/15 to-leaf-400/20 blur-3xl transition-opacity duration-500 group-hover:opacity-100",
                    isHero
                      ? "h-64 w-64 opacity-90"
                      : "h-40 w-40 opacity-0 sm:opacity-60",
                  )}
                />

                <div className="relative flex flex-col gap-5">
                  <span
                    className={cn(
                      "inline-flex items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-600 text-white shadow-soft transition-transform duration-300 group-hover:scale-105",
                      isHero ? "h-16 w-16" : "h-14 w-14",
                    )}
                  >
                    <Icon
                      name={f.icon}
                      className={cn(isHero ? "h-8 w-8" : "h-6 w-6")}
                      aria-hidden="true"
                    />
                  </span>

                  <div className="flex flex-col gap-2.5">
                    <h3
                      className={cn(
                        "font-display font-semibold text-fg",
                        isHero ? "text-2xl sm:text-3xl" : "text-xl",
                      )}
                    >
                      {f.title}
                    </h3>
                    <p
                      className={cn(
                        "leading-relaxed text-muted",
                        isHero ? "text-base sm:max-w-md sm:text-lg" : "text-sm sm:text-base",
                      )}
                    >
                      {f.body}
                    </p>
                  </div>
                </div>

                {/* Mini countdown illustration anchoring the hero tile. */}
                {isHero ? (
                  <Reveal direction="up" delay={0.1}>
                    <div className="relative mt-2 flex items-center gap-3">
                      {["12", ":", "34", ":", "59"].map((unit, i) => (
                        <span
                          key={`${unit}-${i}`}
                          className={cn(
                            unit === ":"
                              ? "font-display text-xl font-bold text-brand-700 dark:text-brand-300"
                              : "flex h-12 min-w-12 items-center justify-center rounded-xl border border-line bg-surface/80 px-2 font-display text-lg font-bold tabular-nums text-fg shadow-soft",
                          )}
                        >
                          {unit}
                        </span>
                      ))}
                      <span className="ml-1 text-xs font-medium uppercase tracking-wider text-subtle">
                        {t("features.heroNote")}
                      </span>
                    </div>
                  </Reveal>
                ) : null}
              </GlassCard>
            </StaggerItem>
          );
        })}
      </Stagger>
    </Section>
  );
}
