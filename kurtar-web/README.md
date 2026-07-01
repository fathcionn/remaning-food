# Kurtar — marketing website

A futuristic, production-ready marketing site for **Kurtar**, an end-of-day food
deals marketplace that lets restaurants & bakeries sell what's left to nearby
customers at a big discount. Built to wow visitors, explain the app, drive **app
downloads**, and recruit **restaurant partners**.

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** (CSS-first theme tokens in `app/globals.css` — no `tailwind.config.js`)
- **Framer Motion** (scroll reveals, parallax, magnetic hovers, counters)
- **Lenis** (smooth scrolling, auto-disabled under reduced-motion)
- **Lucide React** icons (brand glyphs are custom inline SVGs in `components/ui/BrandIcons.tsx`)
- Light + **dark mode** with a toggle (class-based, no-flash inline script)
- **TR (default) / EN** bilingual with a lightweight custom i18n provider

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm start        # serve the production build
```

## Project structure

```
app/
  layout.tsx            # fonts, metadata (localized), providers, navbar/footer, JSON-LD
  page.tsx              # Home (composes all sections)
  restaurants/page.tsx  # Partner landing + sign-up
  about/page.tsx        # Mission / story
  privacy|terms/page.tsx
  not-found.tsx         # branded 404
  sitemap.ts, robots.ts, opengraph-image.tsx
  api/partner/route.ts  # partner sign-up endpoint (placeholder)
  api/newsletter/route.ts
  globals.css           # Tailwind v4 @theme tokens, dark mode, glass/gradient/aurora utils
components/
  layout/   Navbar, Footer
  providers/ Theme, Locale (i18n), Lenis, Providers
  sections/ Hero, PhoneMockup, HowItWorks, Categories, Impact, Features,
            Screenshots, RestaurantsTeaser, Testimonials, Faq, FinalCta,
            restaurants/*, AboutContent, LegalContent
  ui/       Button, Container, Section, GlassCard, Badge, Reveal, AnimatedCounter,
            Marquee, Aurora, AppBadges, NewsletterForm, ThemeToggle, LangSwitcher,
            Magnetic, Logo, Icon, BrandIcons
lib/        site.ts (constants + stats), i18n.ts, cn.ts
messages/   tr.json (default), en.json   ← all copy lives here
```

## Swapping in your real content

Everything is placeholder-but-realistic. The main things to replace:

| What | Where |
| --- | --- |
| App name, domain, **store links**, email, **social links** | `lib/site.ts` |
| Impact / partner **stat numbers** | `lib/site.ts` (`stats`) |
| All headlines, copy, FAQ, testimonials | `messages/tr.json` + `messages/en.json` |
| Colors / brand ramp | `app/globals.css` (`--color-brand-*`, semantic tokens) |
| OG share image | `app/opengraph-image.tsx` |
| Favicon / app icons | `app/favicon.ico` (+ add `icon.png`, `apple-icon.png`) |
| App screenshots | `components/sections/Screenshots.tsx` (currently styled placeholders) |
| Partner logos | `components/sections/PartnerMarquee.tsx` (currently styled name chips) |

The **partner sign-up** and **newsletter** forms POST to `app/api/partner/route.ts`
and `app/api/newsletter/route.ts`. They currently validate + `console.log`. Look for
the `TODO (connect your backend)` comment in each and wire up your email service /
CRM / database (Resend, Mailchimp, a webhook, etc.).

## i18n

Turkish is the default; an EN/TR toggle (top-right) switches instantly and persists
in a cookie. Copy is fully externalized in `messages/*.json`. Components read it via
`const { t, m } = useI18n()` — `t("a.b.c", { var })` for strings, `m` for arrays.

> **Note:** the brief asked for `next-intl`. Because this targets the just-released
> Next.js 16, we used a tiny self-contained provider (`components/providers/LocaleProvider.tsx`)
> with the same `t()` ergonomics to avoid version-compatibility risk. To migrate to
> next-intl later, swap that provider and keep the `messages/*.json` files.

## Dark mode

Class-based (`.dark` on `<html>`), toggled in the navbar/footer, with a pre-paint
inline script (`app/layout.tsx`) so there's no flash. Defaults to the system theme.
Surfaces/text/borders use semantic CSS-variable tokens that flip automatically.

## Accessibility & motion

Semantic HTML, visible focus rings, labelled controls, and **`prefers-reduced-motion`**
is respected everywhere (Lenis off, Framer Motion offsets removed, CSS animations
neutralized via `app/globals.css`).

## Performance notes

- Fonts via `next/font` (self-hosted, `display: swap`, `latin-ext` for Turkish).
- No heavy 3D: the brief's optional React-Three-Fiber hero was implemented as a
  lightweight DOM/Framer-Motion floating + parallax phone (`PhoneMockup.tsx`) to keep
  Lighthouse high. To add R3F later, lazy-load it behind a static fallback in the hero.
- Images: swap the placeholder screenshots for real ones and use `next/image`.

## Deploy to Vercel

1. Push this folder to a Git repo.
2. Import it on [vercel.com/new](https://vercel.com/new) — framework auto-detected.
3. (Optional) add env vars when you wire the forms to a real service.
4. Deploy. Set your custom domain and update `site.url` in `lib/site.ts`.

---

Placeholder content is clearly marked (`TODO`, `placeholder`) so it demos great out
of the box and is easy to make real.
