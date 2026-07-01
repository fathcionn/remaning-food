"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Clock, MapPin } from "lucide-react";
import { useRef } from "react";

import { useI18n } from "@/components/providers/LocaleProvider";

const categories = ["🥐", "🍔", "🍰", "☕", "🍕"];

const deals = [
  {
    emoji: "🥐",
    place: "Altın Fırın",
    price: "₺30",
    was: "₺80",
    off: "-62%",
    left: 3,
    time: "19:30",
    bag: true,
    grad: "from-[#FFE9D6] to-[#FFB37E]",
  },
  {
    emoji: "🍔",
    place: "Şahin Burger",
    price: "₺99",
    was: "₺220",
    off: "-55%",
    left: 5,
    time: "21:00",
    bag: false,
    grad: "from-[#FFD9C2] to-[#FF9866]",
  },
];

// Floating, parallax-tilting phone showing a mini "Discover" screen. The whole
// thing is built with DOM so it stays crisp and lightweight (no 3D/image).
export function PhoneMockup() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const rotate = useTransform(scrollYProgress, [0, 1], [8, -8]);
  const y = useTransform(scrollYProgress, [0, 1], [30, -30]);
  const { t } = useI18n();

  return (
    <div
      ref={ref}
      aria-hidden
      className="relative mx-auto w-[280px] sm:w-[320px]"
      style={{ perspective: 1200 }}
    >
      <motion.div
        style={reduce ? undefined : { rotate, y }}
        className="animate-float relative"
      >
        <div className="relative rounded-[2.75rem] border border-line bg-neutral-900 p-2.5 shadow-soft dark:border-white/10">
          <div className="overflow-hidden rounded-[2.25rem] bg-bg">
            {/* status bar */}
            <div className="flex items-center justify-between px-6 pt-4 text-[11px] font-semibold text-fg">
              <span>9:41</span>
              <span className="flex gap-1">
                <span className="h-2 w-2 rounded-full bg-fg/70" />
                <span className="h-2 w-2 rounded-full bg-fg/40" />
                <span className="h-2 w-2 rounded-full bg-fg/20" />
              </span>
            </div>

            {/* header */}
            <div className="px-5 pb-3 pt-3">
              <h3 className="font-display text-2xl font-bold text-fg">{t("hero.discoverTitle")}</h3>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                <MapPin className="h-3 w-3 text-brand-500" /> {t("hero.nearYou")} · İstanbul
              </p>
            </div>

            {/* category pills */}
            <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 pb-3">
              {categories.map((c, i) => (
                <span
                  key={c}
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-base ${
                    i === 0 ? "bg-brand-500 text-white" : "bg-surface text-fg"
                  } border border-line`}
                >
                  {c}
                </span>
              ))}
            </div>

            {/* deal cards */}
            <div className="flex flex-col gap-3 px-5 pb-6">
              {deals.map((d) => (
                <div
                  key={d.place}
                  className="overflow-hidden rounded-2xl border border-line bg-surface shadow-soft"
                >
                  <div className={`relative grid h-20 place-items-center bg-gradient-to-br ${d.grad}`}>
                    <span className="text-4xl">{d.emoji}</span>
                    <span className="absolute left-2 top-2 rounded-full bg-leaf-500 px-2 py-0.5 text-[10px] font-bold text-white">
                      {d.off}
                    </span>
                    {d.bag ? (
                      <span className="absolute left-12 top-2 rounded-full bg-brand-500 px-2 py-0.5 text-[10px] font-bold text-white">
                        🎁 {t("hero.bag")}
                      </span>
                    ) : null}
                    <span className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-bold text-white">
                      <Clock className="h-2.5 w-2.5" /> {t("hero.pickLater", { time: d.time })}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3">
                    <div>
                      <p className="text-sm font-bold text-fg">{d.place}</p>
                      <p className="text-[11px] text-muted">{t("hero.left", { n: d.left })}</p>
                    </div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-base font-extrabold text-brand-600">{d.price}</span>
                      <span className="text-xs text-subtle line-through">{d.was}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
