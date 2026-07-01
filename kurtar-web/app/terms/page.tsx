import type { Metadata } from "next";

import { LegalContent } from "@/components/sections/LegalContent";

export const metadata: Metadata = {
  title: "Terms of Service",
};

export default function TermsPage() {
  return <LegalContent kind="terms" />;
}
