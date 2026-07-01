"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

import { Locale, Messages, messages, translate } from "@/lib/i18n";

interface LocaleContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  m: Messages;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    try {
      document.cookie = `locale=${l};path=/;max-age=31536000;samesite=lax`;
      document.documentElement.lang = l;
    } catch {
      /* non-fatal */
    }
  }, []);

  const m = messages[locale];
  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => translate(m, key, vars),
    [m],
  );

  const value = useMemo<LocaleContextValue>(
    () => ({ locale, setLocale, t, m }),
    [locale, setLocale, t, m],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useI18n(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useI18n must be used within a LocaleProvider");
  return ctx;
}
