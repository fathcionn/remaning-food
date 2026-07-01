"use client";

import { useI18n } from "@/components/providers/LocaleProvider";
import { AppBadges } from "@/components/ui/AppBadges";
import { NewsletterForm } from "@/components/ui/NewsletterForm";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";

export function FinalCta() {
  const { t } = useI18n();

  return (
    <Section id="download">
      <Reveal>
        <div className="relative overflow-hidden rounded-4xl bg-gradient-to-br from-brand-500 via-brand-600 to-brand-700 p-10 text-white shadow-soft sm:p-16">
          {/* Decorative blurred glow circles */}
          <div
            aria-hidden
            className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-white/15 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-leaf-400/25 blur-3xl"
          />

          <div className="relative flex flex-col items-center gap-7 text-center">
            <div className="flex flex-col items-center gap-4">
              <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl">
                {t("finalCta.title")}
              </h2>
              <p className="max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
                {t("finalCta.subtitle")}
              </p>
            </div>

            <AppBadges className="justify-center" />

            <NewsletterForm className="mx-auto max-w-md" />

            <p className="text-sm text-white/70">{t("finalCta.note")}</p>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
