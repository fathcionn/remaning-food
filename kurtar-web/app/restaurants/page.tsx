import type { Metadata } from "next";

import { Benefits } from "@/components/sections/restaurants/Benefits";
import { PartnerFaq } from "@/components/sections/restaurants/PartnerFaq";
import { PartnerForm } from "@/components/sections/restaurants/PartnerForm";
import { PartnerStats } from "@/components/sections/restaurants/PartnerStats";
import { PartnerSteps } from "@/components/sections/restaurants/PartnerSteps";
import { RestaurantHero } from "@/components/sections/restaurants/RestaurantHero";

export const metadata: Metadata = {
  title: "For restaurants — Turn surplus into revenue | Kurtar",
  description:
    "Partner with Kurtar to sell your end-of-day surplus, earn revenue, reach new customers, and move leftover stock before closing — free to start, with a 10-minute setup.",
};

export default function RestaurantsPage() {
  return (
    <>
      <RestaurantHero />
      <PartnerSteps />
      <Benefits />
      <PartnerStats />
      <PartnerForm />
      <PartnerFaq />
    </>
  );
}
