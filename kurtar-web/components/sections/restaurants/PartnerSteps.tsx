"use client";

import { ListPlus, type LucideIcon, QrCode, Smartphone, TrendingUp } from "lucide-react";

import { useI18n } from "@/components/providers/LocaleProvider";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/Reveal";
import { Section, SectionHeading } from "@/components/ui/Section";

const ICONS: LucideIcon[] = [ListPlus, Smartphone, QrCode, TrendingUp];

export function PartnerSteps() {
  const { t, m } = useI18n();
  const steps = m.restaurants.how.steps;

  return (
    <Section id="partner-how">
      <Reveal>
        <SectionHeading eyebrow={t("restaurants.how.eyebrow")} title={t("restaurants.how.title")} />
      </Reveal>

      <Stagger className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, i) => {
          const StepIcon = ICONS[i] ?? ListPlus;
          return (
            <StaggerItem key={step.title}>
              <div className="glass h-full rounded-3xl p-6 shadow-soft transition hover:-translate-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-display text-4xl font-bold text-brand-700 dark:text-brand-300">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 text-white shadow-soft">
                    <StepIcon className="h-6 w-6" aria-hidden />
                  </span>
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-fg">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
              </div>
            </StaggerItem>
          );
        })}
      </Stagger>
    </Section>
  );
}
