"use client";

import { Check } from "lucide-react";
import { useState } from "react";

import { useI18n } from "@/components/providers/LocaleProvider";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { GlassCard } from "@/components/ui/GlassCard";
import { Reveal } from "@/components/ui/Reveal";
import { Eyebrow } from "@/components/ui/Section";

type Field = "name" | "contact" | "city" | "phone" | "email";
const FIELDS: Field[] = ["name", "contact", "city", "phone", "email"];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Status = "idle" | "submitting" | "success" | "error";

export function PartnerForm() {
  const { t } = useI18n();
  const [values, setValues] = useState<Record<Field, string>>({
    name: "",
    contact: "",
    city: "",
    phone: "",
    email: "",
  });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<Status>("idle");

  function validate(): boolean {
    const next: Partial<Record<Field, string>> = {};
    for (const f of FIELDS) {
      if (!values[f].trim()) next[f] = t("restaurants.form.required");
    }
    if (values.email.trim() && !EMAIL_RE.test(values.email.trim())) {
      next.email = t("restaurants.form.invalidEmail");
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function update(field: Field, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!validate()) return;
    setStatus("submitting");
    try {
      const res = await fetch("/api/partner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) throw new Error("request failed");
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="partner-form" className="relative scroll-mt-24 py-20 sm:py-28">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal direction="right">
            <div className="flex max-w-xl flex-col gap-4">
              <Eyebrow>{t("restaurants.form.eyebrow")}</Eyebrow>
              <h2 className="font-display text-3xl font-bold tracking-tight text-fg sm:text-4xl">
                {t("restaurants.form.title")}
              </h2>
              <p className="text-base leading-relaxed text-muted sm:text-lg">
                {t("restaurants.form.subtitle")}
              </p>
            </div>
          </Reveal>

          <Reveal direction="left">
            <GlassCard className="p-7 sm:p-8">
              {status === "success" ? (
                <div className="flex flex-col items-center gap-4 py-8 text-center">
                  <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-leaf-400 to-leaf-600 text-white shadow-soft">
                    <Check className="h-7 w-7" aria-hidden />
                  </span>
                  <h3 className="font-display text-xl font-bold text-fg">
                    {t("restaurants.form.successTitle")}
                  </h3>
                  <p className="max-w-sm text-sm leading-relaxed text-muted">
                    {t("restaurants.form.successBody")}
                  </p>
                </div>
              ) : (
                <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
                  {FIELDS.map((field) => (
                    <div key={field} className="flex flex-col gap-1.5">
                      <label
                        htmlFor={`partner-${field}`}
                        className="text-sm font-semibold text-fg"
                      >
                        {t(`restaurants.form.${field}`)}
                      </label>
                      <input
                        id={`partner-${field}`}
                        name={field}
                        type={field === "email" ? "email" : field === "phone" ? "tel" : "text"}
                        value={values[field]}
                        onChange={(e) => update(field, e.target.value)}
                        placeholder={t(`restaurants.form.${field}Placeholder`)}
                        aria-invalid={errors[field] ? true : undefined}
                        aria-describedby={errors[field] ? `partner-${field}-error` : undefined}
                        className="h-12 rounded-2xl border border-line bg-surface px-4 text-fg outline-none transition placeholder:text-subtle focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30"
                      />
                      {errors[field] ? (
                        <span id={`partner-${field}-error`} className="text-sm text-brand-600">
                          {errors[field]}
                        </span>
                      ) : null}
                    </div>
                  ))}

                  {status === "error" ? (
                    <div className="rounded-2xl border border-brand-500/30 bg-brand-500/10 px-4 py-3">
                      <p className="text-sm font-semibold text-brand-700 dark:text-brand-300">
                        {t("restaurants.form.errorTitle")}
                      </p>
                      <p className="text-sm text-muted">{t("restaurants.form.errorBody")}</p>
                    </div>
                  ) : null}

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={status === "submitting"}
                  >
                    {status === "submitting"
                      ? t("restaurants.form.submitting")
                      : t("restaurants.form.submit")}
                  </Button>
                </form>
              )}
            </GlassCard>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
