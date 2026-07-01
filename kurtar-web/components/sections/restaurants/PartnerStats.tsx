"use client";

import { useI18n } from "@/components/providers/LocaleProvider";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { Container } from "@/components/ui/Container";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/Reveal";

const VALUES: Record<string, number> = {
  revenue: 8400,
  selltime: 18,
  rebooking: 72,
};

export function PartnerStats() {
  const { m } = useI18n();
  const items = m.restaurants.stats.items;

  return (
    <section id="partner-stats" className="relative scroll-mt-24 py-20 sm:py-28">
      <Container>
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-500 via-brand-600 to-leaf-600 px-6 py-16 shadow-soft sm:px-12 sm:py-20">
          <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="animate-aurora absolute -top-24 -left-10 h-72 w-72 rounded-full bg-white/15 blur-3xl" />
            <div className="animate-aurora absolute -bottom-24 right-0 h-72 w-72 rounded-full bg-white/10 blur-3xl [animation-delay:-8s]" />
          </div>

          <Reveal>
            <h2 className="mx-auto max-w-2xl text-center font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {m.restaurants.stats.title}
            </h2>
          </Reveal>

          <Stagger className="mt-12 grid gap-8 sm:grid-cols-3">
            {items.map((item) => (
              <StaggerItem key={item.id} className="text-center">
                <AnimatedCounter
                  value={VALUES[item.id] ?? 0}
                  prefix={item.prefix ?? ""}
                  suffix={item.suffix ?? ""}
                  className="font-display text-4xl font-bold text-white sm:text-5xl"
                />
                <p className="mt-2 text-sm font-medium text-white/80">{item.label}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </Container>
    </section>
  );
}
