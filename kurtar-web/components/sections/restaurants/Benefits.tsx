"use client";

import { useI18n } from "@/components/providers/LocaleProvider";
import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/Reveal";
import { Section, SectionHeading } from "@/components/ui/Section";

export function Benefits() {
  const { t, m } = useI18n();
  const items = m.restaurants.benefits.items;

  return (
    <Section id="partner-benefits">
      <Reveal>
        <SectionHeading
          eyebrow={t("restaurants.benefits.eyebrow")}
          title={t("restaurants.benefits.title")}
        />
      </Reveal>

      <Stagger className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <StaggerItem key={item.title}>
            <GlassCard className="h-full transition hover:-translate-y-1">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 text-white shadow-soft">
                <Icon name={item.icon} className="h-6 w-6" />
              </span>
              <h3 className="mt-5 font-display text-lg font-bold text-fg">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
            </GlassCard>
          </StaggerItem>
        ))}
      </Stagger>
    </Section>
  );
}
