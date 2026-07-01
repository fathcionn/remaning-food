"use client";

import { useI18n } from "@/components/providers/LocaleProvider";
import { Container } from "@/components/ui/Container";

export function LegalContent({ kind }: { kind: "privacy" | "terms" }) {
  const { m } = useI18n();
  const legal = m.legal[kind];

  return (
    <Container>
      <article className="mx-auto max-w-3xl pb-20 pt-32">
        <h1 className="font-display text-4xl font-bold tracking-tight text-fg sm:text-5xl">
          {legal.title}
        </h1>
        <p className="mt-3 text-sm text-subtle">{legal.updated}</p>
        <p className="mt-6 text-lg leading-relaxed text-muted">{legal.intro}</p>

        <div className="mt-12 flex flex-col gap-10">
          {legal.sections.map((section, i) => (
            <section key={i}>
              <h2 className="font-display text-2xl font-bold tracking-tight text-fg">
                {section.h}
              </h2>
              <p className="mt-3 leading-relaxed text-muted">{section.p}</p>
            </section>
          ))}
        </div>
      </article>
    </Container>
  );
}
