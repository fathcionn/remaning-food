"use client";

import { Section, SectionHeading } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { useI18n } from "@/components/providers/LocaleProvider";

const EMOJIS = ["🍞", "🥗", "🍱", "🥐"];

export function Screenshots() {
  const { t, m } = useI18n();
  const shots = m.screenshots.shots;

  return (
    <Section id="screenshots">
      <SectionHeading
        eyebrow={t("screenshots.eyebrow")}
        title={t("screenshots.title")}
        subtitle={t("screenshots.subtitle")}
      />

      <div className="mt-14 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-6 no-scrollbar sm:gap-8 lg:grid lg:grid-cols-4 lg:overflow-visible">
        {shots.map((shot, i) => {
          const tilt = i % 2 === 0 ? "-3deg" : "3deg";
          return (
            <Reveal
              key={i}
              direction="up"
              delay={i * 0.1}
              className="min-w-[15rem] shrink-0 snap-center sm:min-w-[17rem] lg:min-w-0"
            >
              <div className="flex flex-col items-center gap-4">
                <div
                  className="group rounded-[2rem] border border-line bg-neutral-900 p-2 shadow-soft transition-transform duration-500 ease-out hover:-translate-y-1 hover:rotate-0"
                  style={{ transform: `rotate(${tilt})` }}
                >
                  <div className="relative flex aspect-[9/19] w-full flex-col overflow-hidden rounded-[1.6rem] bg-gradient-to-br from-brand-100 to-brand-300 dark:from-brand-500/30 dark:to-brand-700/40">
                    {/* Notch */}
                    <div
                      aria-hidden
                      className="mx-auto mt-3 h-1.5 w-12 rounded-full bg-neutral-900/20 dark:bg-white/20"
                    />
                    {/* Big food emoji */}
                    <div className="flex flex-1 items-center justify-center">
                      <span aria-hidden className="text-6xl drop-shadow-sm sm:text-7xl">
                        {EMOJIS[i % EMOJIS.length]}
                      </span>
                    </div>
                    {/* Caption bar inside the screen */}
                    <div className="m-3 rounded-2xl bg-white/70 px-4 py-3 backdrop-blur dark:bg-neutral-900/60">
                      <div className="h-2.5 w-2/3 rounded-full bg-brand-500/70" />
                      <div className="mt-2 h-2 w-1/2 rounded-full bg-neutral-900/15 dark:bg-white/20" />
                    </div>
                  </div>
                </div>
                <p className="max-w-[15rem] text-center text-sm leading-relaxed text-muted">
                  {shot.caption}
                </p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
