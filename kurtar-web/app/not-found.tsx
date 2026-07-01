"use client";

import { useI18n } from "@/components/providers/LocaleProvider";
import { Aurora } from "@/components/ui/Aurora";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export default function NotFound() {
  const { t } = useI18n();

  return (
    <section className="relative grid min-h-[70vh] place-items-center overflow-hidden">
      <Aurora />
      <Container>
        <div className="mx-auto flex max-w-xl flex-col items-center gap-5 text-center">
          <span className="gradient-text font-display text-8xl font-bold leading-none sm:text-9xl">
            404
          </span>
          <h1 className="font-display text-2xl font-bold tracking-tight text-fg sm:text-3xl">
            {t("notFound.title")}
          </h1>
          <p className="text-lg leading-relaxed text-muted">{t("notFound.subtitle")}</p>
          <Button href="/" size="lg" className="mt-2">
            {t("notFound.home")}
          </Button>
        </div>
      </Container>
    </section>
  );
}
