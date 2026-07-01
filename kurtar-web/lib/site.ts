// Central place to swap real values. Replace the placeholder store/social links
// and the contact emails with your own before launch.
export const site = {
  name: "Kurtar",
  domain: "kurtar.app",
  url: "https://kurtar.app",
  // TODO: replace with your real store listings once published.
  appStoreUrl: "https://apps.apple.com/app/id000000000",
  playStoreUrl: "https://play.google.com/store/apps/details?id=com.kurtar.app",
  email: "hello@kurtar.app",
  partnerEmail: "partners@kurtar.app",
  social: {
    instagram: "https://instagram.com/kurtarapp",
    x: "https://x.com/kurtarapp",
    linkedin: "https://linkedin.com/company/kurtarapp",
    tiktok: "https://tiktok.com/@kurtarapp",
  },
} as const;

// Placeholder stats — swap for live numbers (or wire to an API) before launch.
export const stats = {
  mealsRescued: 128000,
  dealsGrabbed: 540000,
  moneySavedTry: 9400000,
  partners: 640,
} as const;
