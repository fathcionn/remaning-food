"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useI18n } from "@/components/providers/LocaleProvider";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { LangSwitcher } from "@/components/ui/LangSwitcher";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { cn } from "@/lib/cn";

const links = [
  { key: "nav.howItWorks", href: "/#how" },
  { key: "nav.categories", href: "/#categories" },
  { key: "nav.impact", href: "/#impact" },
  { key: "nav.forRestaurants", href: "/restaurants" },
];

export function Navbar() {
  const { t } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className={cn("transition-all duration-300", scrolled ? "pt-2" : "pt-4")}>
        <Container>
          <nav
            className={cn(
              "flex items-center justify-between rounded-2xl border px-3 transition-all duration-300 sm:px-4",
              scrolled ? "glass border-line py-2 shadow-soft" : "border-transparent py-2.5",
            )}
          >
            <Logo />

            <div className="hidden items-center gap-1 lg:flex">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="rounded-full px-3.5 py-2 text-sm font-medium text-muted transition hover:text-fg"
                >
                  {t(l.key)}
                </Link>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-2 sm:flex">
                <LangSwitcher />
                <ThemeToggle />
              </div>
              <div className="hidden sm:block">
                <Button href="/#download" size="sm">
                  {t("common.getApp")}
                </Button>
              </div>
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-label={open ? t("nav.closeMenu") : t("nav.openMenu")}
                aria-expanded={open}
                className="grid h-10 w-10 place-items-center rounded-full border border-line bg-surface/70 text-fg lg:hidden"
              >
                {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </nav>
        </Container>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 lg:hidden"
          >
            <div className="absolute inset-0 bg-bg/95 backdrop-blur-xl" />
            <div className="relative flex h-full flex-col px-6 pb-10 pt-28">
              <nav className="flex flex-col gap-1">
                {links.map((l, i) => (
                  <motion.div
                    key={l.href}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 * i + 0.05 }}
                  >
                    <Link
                      href={l.href}
                      onClick={() => setOpen(false)}
                      className="block rounded-2xl px-4 py-4 font-display text-2xl font-semibold text-fg transition hover:bg-fg/5"
                    >
                      {t(l.key)}
                    </Link>
                  </motion.div>
                ))}
              </nav>
              <div className="mt-auto flex flex-col gap-5">
                <div className="flex items-center gap-2">
                  <LangSwitcher />
                  <ThemeToggle />
                </div>
                <Button href="/#download" size="lg" onClick={() => setOpen(false)} className="w-full">
                  {t("common.getApp")}
                </Button>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
