import en from "@/messages/en.json";
import tr from "@/messages/tr.json";

export const locales = ["tr", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "tr";

export const localeNames: Record<Locale, string> = {
  tr: "Türkçe",
  en: "English",
};

export type Messages = typeof tr;
export const messages: Record<Locale, Messages> = { tr, en: en as Messages };

export function isLocale(value: string | undefined): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}

// Resolve a dot-path ("hero.title") against a messages object, with {var}
// interpolation. Falls back to the key so missing strings are obvious, not blank.
export function translate(
  dict: Messages,
  key: string,
  vars?: Record<string, string | number>,
): string {
  const raw = key
    .split(".")
    .reduce<unknown>((acc, part) => (acc && typeof acc === "object" ? (acc as Record<string, unknown>)[part] : undefined), dict);

  if (typeof raw !== "string") return key;
  if (!vars) return raw;
  return raw.replace(/\{(\w+)\}/g, (_, name: string) =>
    vars[name] !== undefined ? String(vars[name]) : `{${name}}`,
  );
}
