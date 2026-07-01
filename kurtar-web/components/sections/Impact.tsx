"use client";

import { BadgePercent, Store, Wallet, ShoppingBag } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { useI18n } from "@/components/providers/LocaleProvider";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { stats } from "@/lib/site";

const valueById: Record<string, number> = {
  meals: stats.mealsRescued,
  deals: stats.dealsGrabbed,
  money: stats.moneySavedTry,
  partners: stats.partners,
};

const iconById: Record<string, LucideIcon> = {
  meals: ShoppingBag,
  deals: BadgePercent,
  money: Wallet,
  partners: Store,
};

export function Impact() {
  const { m } = useI18n();

  return (
    <Section id="impact">
      <Reveal direction="up">
        <div className="relative overflow-hidden rounded-4xl bg-gradient-to-br from-brand-500 to-brand-700 p-10 text-white shadow-soft sm:p-16">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-white/15 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-28 -left-16 h-80 w-80 rounded-full bg-white/10 blur-3xl"
          />

          <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-4 text-center">
            <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white">
              {m.impact.eyebrow}
            </span>
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl">
              {m.impact.title}
            </h2>
            <p className="text-base leading-relaxed text-white/80 sm:text-lg">
              {m.impact.subtitle}
            </p>
          </div>

          <Stagger className="relative mt-12 grid grid-cols-2 gap-8 lg:grid-cols-4">
            {m.impact.items.map((item) => {
              const ItemIcon = iconById[item.id] ?? ShoppingBag;
              const value = valueById[item.id] ?? 0;

              return (
                <StaggerItem
                  key={item.id}
                  className="flex flex-col items-center gap-3 text-center"
                >
                  <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
                    <ItemIcon aria-hidden className="h-7 w-7 text-white" />
                  </span>
                  <AnimatedCounter
                    value={value}
                    prefix={item.prefix || ""}
                    suffix={item.suffix || ""}
                    className="font-display text-4xl font-bold text-white sm:text-5xl"
                  />
                  <span className="text-sm font-medium text-white/80 sm:text-base">
                    {item.label}
                  </span>
                </StaggerItem>
              );
            })}
          </Stagger>
        </div>
      </Reveal>
    </Section>
  );
}
