"use client";

import { motion, useReducedMotion, Variants } from "framer-motion";
import { ArrowRight, Star } from "lucide-react";
import Link from "next/link";

import { useI18n } from "@/components/providers/LocaleProvider";
import { AppBadges } from "@/components/ui/AppBadges";
import { Aurora } from "@/components/ui/Aurora";
import { Badge } from "@/components/ui/Badge";
import { Container } from "@/components/ui/Container";

import { PhoneMockup } from "./PhoneMockup";

export function Hero() {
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
      <Aurora />
      <Container>
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="flex flex-col items-start gap-6"
          >
            <motion.div variants={item}>
              <Badge tone="brand">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-500" />
                {t("hero.badge")}
              </Badge>
            </motion.div>

            <motion.h1
              variants={item}
              className="font-display text-4xl font-bold leading-[1.04] tracking-tight text-fg sm:text-6xl md:text-[4.5rem]"
            >
              {t("hero.titlePre")} <span className="gradient-text">{t("hero.titleHighlight")}</span>{" "}
              {t("hero.titlePost")}
            </motion.h1>

            <motion.p variants={item} className="max-w-xl text-lg leading-relaxed text-muted">
              {t("hero.subtitle")}
            </motion.p>

            <motion.div variants={item}>
              <AppBadges />
            </motion.div>

            <motion.div variants={item} className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link
                href="/restaurants"
                className="group inline-flex items-center gap-1.5 text-sm font-semibold text-fg transition hover:text-brand-600 dark:hover:text-brand-400"
              >
                {t("hero.ctaSecondary")}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <span className="inline-flex items-center gap-2 text-sm text-muted">
                <span className="flex">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-brand-400 text-brand-400" />
                  ))}
                </span>
                {t("hero.ratingNote")}
              </span>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: reduce ? 1 : 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
          >
            <PhoneMockup />
          </motion.div>
        </div>
      </Container>
    </section>
  );
}
