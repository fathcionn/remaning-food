"use client";

import { Quote, Star } from "lucide-react";

import { useI18n } from "@/components/providers/LocaleProvider";
import { GlassCard } from "@/components/ui/GlassCard";
import { Stagger, StaggerItem } from "@/components/ui/Reveal";
import { Section, SectionHeading } from "@/components/ui/Section";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function Testimonials() {
  const { t, m } = useI18n();

  return (
    <Section id="testimonials">
      <SectionHeading
        eyebrow={t("testimonials.eyebrow")}
        title={t("testimonials.title")}
        align="center"
      />

      <Stagger className="mt-14 grid gap-6 sm:grid-cols-2">
        {m.testimonials.items.map((item, i) => (
          <StaggerItem key={i}>
            <GlassCard className="flex h-full flex-col gap-5 transition hover:-translate-y-1">
              <Quote className="h-8 w-8 text-brand-400" aria-hidden="true" />

              <p className="text-fg leading-relaxed">{item.quote}</p>

              <div className="mt-auto flex items-center gap-4 pt-2">
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-leaf-500 font-display text-sm font-bold text-white"
                  aria-hidden="true"
                >
                  {initials(item.name)}
                </span>

                <div className="flex flex-1 flex-col">
                  <span className="font-semibold text-fg">{item.name}</span>
                  <span className="text-sm text-subtle">{item.role}</span>
                </div>

                <span className="flex shrink-0 items-center gap-0.5" aria-hidden="true">
                  {Array.from({ length: item.rating }).map((_, s) => (
                    <Star key={s} className="h-4 w-4 fill-brand-400 text-brand-400" />
                  ))}
                </span>
              </div>
            </GlassCard>
          </StaggerItem>
        ))}
      </Stagger>
    </Section>
  );
}
