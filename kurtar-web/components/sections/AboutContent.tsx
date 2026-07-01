"use client";

import { useI18n } from "@/components/providers/LocaleProvider";
import { AppBadges } from "@/components/ui/AppBadges";
import { Aurora } from "@/components/ui/Aurora";
import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/Reveal";
import { Container } from "@/components/ui/Container";
import { Eyebrow, Section } from "@/components/ui/Section";

export function AboutContent() {
  const { t, m } = useI18n();

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden pb-16 pt-32 sm:pt-40">
        <Aurora className="opacity-60" />
        <Container>
          <Reveal direction="up" className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
            <Eyebrow>{t("about.hero.badge")}</Eyebrow>
            <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight text-fg sm:text-6xl">
              {t("about.hero.titlePre")}{" "}
              <span className="gradient-text">{t("about.hero.titleHighlight")}</span>
              {t("about.hero.titlePost") ? ` ${t("about.hero.titlePost")}` : ""}
            </h1>
            <p className="max-w-2xl text-lg leading-relaxed text-muted">
              {t("about.hero.subtitle")}
            </p>
          </Reveal>
        </Container>
      </section>

      {/* Story */}
      <Section>
        <Reveal direction="up" className="mx-auto flex max-w-2xl flex-col gap-6">
          <h2 className="font-display text-3xl font-bold tracking-tight text-fg sm:text-4xl">
            {t("about.story.title")}
          </h2>
          <div className="flex flex-col gap-5">
            {m.about.story.paragraphs.map((paragraph, i) => (
              <p key={i} className="text-base leading-relaxed text-muted sm:text-lg">
                {paragraph}
              </p>
            ))}
          </div>
        </Reveal>
      </Section>

      {/* Values */}
      <Section className="py-16 sm:py-20">
        <Reveal direction="up" className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold tracking-tight text-fg sm:text-4xl">
            {t("about.values.title")}
          </h2>
        </Reveal>

        <Stagger className="grid gap-5 sm:grid-cols-2">
          {m.about.values.items.map((value) => (
            <StaggerItem key={value.title}>
              <GlassCard className="h-full transition hover:-translate-y-1">
                <div className="flex flex-col gap-4">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
                    <Icon name={value.icon} className="h-6 w-6" />
                  </span>
                  <h3 className="font-display text-xl font-semibold text-fg">{value.title}</h3>
                  <p className="text-base leading-relaxed text-muted">{value.body}</p>
                </div>
              </GlassCard>
            </StaggerItem>
          ))}
        </Stagger>
      </Section>

      {/* CTA */}
      <Section>
        <Reveal direction="up">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-500 to-leaf-600 px-8 py-14 text-center shadow-soft sm:px-14 sm:py-20">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-0 opacity-30 [background:radial-gradient(circle_at_20%_20%,white,transparent_55%)]"
            />
            <div className="relative flex flex-col items-center gap-6">
              <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {t("about.cta.title")}
              </h2>
              <p className="max-w-xl text-lg leading-relaxed text-white/90">
                {t("about.cta.subtitle")}
              </p>
              <AppBadges className="justify-center" />
            </div>
          </div>
        </Reveal>
      </Section>
    </>
  );
}
