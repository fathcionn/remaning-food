"use client";

import { useI18n } from "@/components/providers/LocaleProvider";
import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/Reveal";
import { Section, SectionHeading } from "@/components/ui/Section";

type CategoryItem = { name: string; icon: string };

export function Categories() {
  const { t, m } = useI18n();
  const items = (m.categories?.items ?? []) as CategoryItem[];

  // Render the localized title with its final word highlighted in the brand gradient.
  const title = t("categories.title");
  const lastSpace = title.lastIndexOf(" ");
  const titleLead = lastSpace >= 0 ? title.slice(0, lastSpace) : "";
  const titleHighlight = lastSpace >= 0 ? title.slice(lastSpace + 1) : title;

  return (
    <Section id="categories">
      <Reveal>
        <SectionHeading
          eyebrow={t("categories.eyebrow")}
          title={
            <>
              {titleLead ? <>{titleLead} </> : null}
              <span className="gradient-text">{titleHighlight}</span>
            </>
          }
          subtitle={t("categories.subtitle")}
          align="center"
        />
      </Reveal>

      <Stagger className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
        {items.map((c) => (
          <StaggerItem key={c.name}>
            <GlassCard className="group flex h-full flex-col items-center gap-4 p-6 text-center ring-1 ring-transparent transition hover:-translate-y-1 hover:ring-brand-300/60 dark:hover:ring-brand-500/30">
              <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 transition-colors group-hover:bg-brand-100 dark:bg-brand-500/10 dark:group-hover:bg-brand-500/20">
                <Icon name={c.icon} className="h-8 w-8 text-brand-500" />
              </span>
              <span className="font-semibold text-fg">{c.name}</span>
            </GlassCard>
          </StaggerItem>
        ))}
      </Stagger>
    </Section>
  );
}
