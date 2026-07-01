import type { Metadata } from "next";

import { AboutContent } from "@/components/sections/AboutContent";

export const metadata: Metadata = {
  title: "About",
  description:
    "Kurtar is the marketplace for end-of-day food deals — helping people eat well for less and local spots sell what's left, across Turkey.",
};

export default function AboutPage() {
  return <AboutContent />;
}
