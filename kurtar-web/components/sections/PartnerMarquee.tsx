"use client";

import { Store, Utensils } from "lucide-react";

import { useI18n } from "@/components/providers/LocaleProvider";
import { Marquee } from "@/components/ui/Marquee";
import { stats } from "@/lib/site";

// Placeholder partner "logos" — no real brand assets exist, so each is rendered
// as a glass pill with an invented Turkish-style place name. Alternating the
// Store / Utensils icon keeps the row visually varied.
const partners = [
  { name: "Altın Fırın", icon: Store },
  { name: "Şahin Burger", icon: Utensils },
  { name: "Café Mola", icon: Utensils },
  { name: "Tatlı Dünyası", icon: Store },
  { name: "Mahalle Mutfağı", icon: Utensils },
  { name: "Deniz Balık", icon: Utensils },
  { name: "Yeşil Bahçe", icon: Store },
  { name: "Köşe Pastane", icon: Store },
  { name: "Gün Kahve", icon: Utensils },
  { name: "Bereket Lokanta", icon: Utensils },
  { name: "Asma Yaprak", icon: Store },
  { name: "Fırın 34", icon: Store },
];

export function PartnerMarquee() {
  const { t } = useI18n();

  return (
    <section className="border-y border-line py-10">
      <p className="mb-8 text-center text-xs font-semibold uppercase tracking-[0.2em] text-muted">
        {t("marquee.label", { n: stats.partners })}
      </p>

      <div className="relative">
        <Marquee>
          {partners.map((partner) => (
            <div
              key={partner.name}
              className="glass mx-3 flex shrink-0 items-center gap-3 rounded-2xl px-5 py-3 transition hover:-translate-y-1"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-leaf-500 text-white shadow-soft">
                <partner.icon className="h-4 w-4" aria-hidden />
              </span>
              <span className="whitespace-nowrap font-display text-sm font-semibold text-fg">
                {partner.name}
              </span>
            </div>
          ))}
        </Marquee>

        {/* Edge fade masks so the marquee dissolves into the page background. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-bg to-transparent sm:w-24"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-bg to-transparent sm:w-24"
        />
      </div>
    </section>
  );
}
