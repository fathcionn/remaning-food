"use client";

import { Tag } from "lucide-react";
import Link from "next/link";

import { useI18n } from "@/components/providers/LocaleProvider";
import { AppBadges } from "@/components/ui/AppBadges";
import { InstagramIcon, LinkedinIcon, XIcon } from "@/components/ui/BrandIcons";
import { Container } from "@/components/ui/Container";
import { LangSwitcher } from "@/components/ui/LangSwitcher";
import { Logo } from "@/components/ui/Logo";
import { NewsletterForm } from "@/components/ui/NewsletterForm";
import { site } from "@/lib/site";

const socials = [
  { Icon: InstagramIcon, href: site.social.instagram, label: "Instagram" },
  { Icon: XIcon, href: site.social.x, label: "X" },
  { Icon: LinkedinIcon, href: site.social.linkedin, label: "LinkedIn" },
];

export function Footer() {
  const { t, m } = useI18n();
  const cols = m.footer.columns;
  const columnList = [cols.product, cols.company, cols.legal, cols.support];
  const year = 2025;

  return (
    <footer className="relative mt-10 border-t border-line bg-surface/40">
      <Container className="py-16">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_2fr]">
          <div className="flex flex-col gap-5">
            <Logo />
            <p className="max-w-xs text-sm leading-relaxed text-muted">{t("footer.tagline")}</p>
            <AppBadges />
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {columnList.map((col) => (
              <div key={col.title}>
                <h3 className="text-sm font-semibold text-fg">{col.title}</h3>
                <ul className="mt-4 flex flex-col gap-2.5">
                  {col.links.map((l) => (
                    <li key={`${col.title}-${l.label}`}>
                      <Link href={l.href} className="text-sm text-muted transition hover:text-fg">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-6 border-t border-line pt-8 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-sm">
            <p className="text-sm font-semibold text-fg">{t("footer.newsletterTitle")}</p>
            <NewsletterForm className="mt-3" />
          </div>
          <div className="flex flex-col gap-4 sm:items-end">
            <div className="flex items-center gap-2">
              {socials.map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="grid h-10 w-10 place-items-center rounded-full border border-line bg-surface/70 text-muted transition hover:text-fg"
                >
                  <Icon className="h-[18px] w-[18px]" />
                </a>
              ))}
              <LangSwitcher />
            </div>
            <p className="inline-flex items-center gap-1.5 text-xs text-subtle">
              <Tag className="h-3.5 w-3.5 text-leaf-500" /> {t("footer.madeWith")}
            </p>
          </div>
        </div>

        <p className="mt-8 text-center text-xs text-subtle">
          © {year} {site.name}. {t("footer.rights")}
        </p>
      </Container>
    </footer>
  );
}
