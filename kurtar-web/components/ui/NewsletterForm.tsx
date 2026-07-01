"use client";

import { ArrowRight, Check, Loader2 } from "lucide-react";
import { useState } from "react";

import { useI18n } from "@/components/providers/LocaleProvider";
import { cn } from "@/lib/cn";

type State = "idle" | "loading" | "done" | "error";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function NewsletterForm({ className }: { className?: string }) {
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>("idle");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setState("error");
      return;
    }
    setState("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <p className={cn("inline-flex items-center gap-2 text-sm font-semibold text-leaf-600 dark:text-leaf-400", className)}>
        <Check className="h-4 w-4" /> {t("common.subscribed")}
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className={cn("w-full", className)} noValidate>
      <div className="flex gap-2">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state === "error") setState("idle");
          }}
          placeholder={t("common.emailPlaceholder")}
          aria-label={t("common.emailPlaceholder")}
          className="h-12 flex-1 rounded-2xl border border-line bg-surface px-4 text-sm text-fg outline-none transition focus:border-brand-500"
        />
        <button
          type="submit"
          disabled={state === "loading"}
          aria-label={t("common.subscribe")}
          className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 text-white transition-transform hover:scale-[1.03] active:scale-[0.97] disabled:opacity-70"
        >
          {state === "loading" ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <ArrowRight className="h-5 w-5" />
          )}
        </button>
      </div>
      {state === "error" ? (
        <p className="mt-2 text-xs text-brand-600">{t("common.newsletterError")}</p>
      ) : null}
    </form>
  );
}
