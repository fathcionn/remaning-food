"use client";

import { motion, useReducedMotion, Variants } from "framer-motion";

import { useI18n } from "@/components/providers/LocaleProvider";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Magnetic } from "@/components/ui/Magnetic";
import { Eyebrow } from "@/components/ui/Section";

export function RestaurantHero() {
  const { t } = useI18n();
  const reduce = useReducedMotion();

  const container: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } },
  };
  const item: Variants = {
    hidden: { opacity: 0, y: reduce ? 0 : 22 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
  };

  return (
    <section className="relative overflow-hidden pb-20 pt-32 sm:pt-40">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="animate-aurora absolute -top-32 left-[8%] h-[32rem] w-[32rem] rounded-full bg-brand-400/30 blur-[120px]" />
        <div className="animate-aurora absolute top-0 right-[8%] h-[28rem] w-[28rem] rounded-full bg-leaf-400/20 blur-[130px] [animation-delay:-9s]" />
      </div>

      <Container>
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="mx-auto flex max-w-3xl flex-col items-center gap-7 text-center"
        >
          <motion.div variants={item}>
            <Eyebrow>{t("restaurants.hero.badge")}</Eyebrow>
          </motion.div>

          <motion.h1
            variants={item}
            className="font-display text-4xl font-bold leading-[1.05] tracking-tight text-fg sm:text-6xl md:text-[4.25rem]"
          >
            {t("restaurants.hero.titlePre")}{" "}
            <span className="gradient-text">{t("restaurants.hero.titleHighlight")}</span>
            {t("restaurants.hero.titlePost")}
          </motion.h1>

          <motion.p variants={item} className="max-w-2xl text-lg leading-relaxed text-muted">
            {t("restaurants.hero.subtitle")}
          </motion.p>

          <motion.div variants={item}>
            <Magnetic>
              <Button href="#partner-form" size="lg">
                {t("restaurants.hero.cta")}
              </Button>
            </Magnetic>
          </motion.div>

          <motion.p variants={item} className="text-sm text-subtle">
            {t("restaurants.hero.note")}
          </motion.p>
        </motion.div>
      </Container>
    </section>
  );
}
