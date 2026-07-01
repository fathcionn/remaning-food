import type { Metadata } from "next";

import { LegalContent } from "@/components/sections/LegalContent";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPage() {
  return <LegalContent kind="privacy" />;
}
