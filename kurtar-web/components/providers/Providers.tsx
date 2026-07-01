"use client";

import { Locale } from "@/lib/i18n";

import { LenisProvider } from "./LenisProvider";
import { LocaleProvider } from "./LocaleProvider";
import { ThemeProvider } from "./ThemeProvider";

export function Providers({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: React.ReactNode;
}) {
  return (
    <ThemeProvider>
      <LocaleProvider initialLocale={initialLocale}>
        <LenisProvider>{children}</LenisProvider>
      </LocaleProvider>
    </ThemeProvider>
  );
}
