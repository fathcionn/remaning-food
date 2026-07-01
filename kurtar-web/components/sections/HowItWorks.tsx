"use client";

import { motion, useReducedMotion } from "framer-motion";
import { PartyPopper, Search, ShoppingBag } from "lucide-react";

import { useI18n } from "@/components/providers/LocaleProvider";
import { Stagger, StaggerItem } from "@/components/ui/Reveal";
import { Section, SectionHeading } from "@/components/ui/Section";

const stepIcons = [Search, ShoppingBag, PartyPopper];

export function HowItWorks() {
  const { t, m } = useI18n();
  const reduce = useReducedMotion();
  const steps = m.how.steps;

  // Highlight the final word of the localized title with the gradient accent.
  const title = t("how.title");
  const lastSpace = title.lastIndexOf(" ");
  const titleLead = lastSpace > 0 ? title.slice(0, lastSpace + 1) : "";
  const titleAccent = lastSpace > 0 ? title.slice(lastSpace + 1) : title;

  return (
    <Section id="how">
      <SectionHeading
        eyebrow={t("how.eyebrow")}
        title={
          <>
            {titleLead}
            <span className="gradient-text">{titleAccent}</span>
          </>
        }
        subtitle={t("how.subtitle")}
      />

      <div className="relative mt-16">
        {/* Animated dashed gradient line connecting the steps (desktop only). */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-9 hidden lg:flex lg:justify-center"
        >
          <motion.div
            className="h-0.5 w-2/3 rounded-full opacity-70 [background-image:repeating-linear-gradient(90deg,var(--color-brand-400)_0_10px,transparent_10px_24px)] [background-size:200%_100%]"
            animate={reduce ? undefined : { backgroundPositionX: ["0%", "200%"] }}
            transition={{ duration: 6, ease: "linear", repeat: Infinity }}
          />
        </div>

        <Stagger className="grid gap-12 lg:grid-cols-3 lg:gap-8">
          {steps.map((step, index) => {
            const StepIcon = stepIcons[index] ?? Search;
            return (
              <StaggerItem
                key={step.title}
                className="group relative flex flex-col items-center text-center"
              >
                <div className="relative mb-6">
                  <div className="flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-600 text-white shadow-soft ring-4 ring-bg transition-transform duration-300 group-hover:-translate-y-1">
                    <span className="font-display text-2xl font-bold">{index + 1}</span>
                  </div>
                  <span className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface text-brand-700 shadow-soft dark:text-brand-300">
                    <StepIcon className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>

                <h3 className="font-display text-xl font-semibold text-fg">{step.title}</h3>
                <p className="mt-3 max-w-xs text-base leading-relaxed text-muted">{step.body}</p>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </Section>
  );
}
