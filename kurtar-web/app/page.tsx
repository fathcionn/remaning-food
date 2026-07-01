import { Categories } from "@/components/sections/Categories";
import { Faq } from "@/components/sections/Faq";
import { Features } from "@/components/sections/Features";
import { FinalCta } from "@/components/sections/FinalCta";
import { Hero } from "@/components/sections/Hero";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { Impact } from "@/components/sections/Impact";
import { PartnerMarquee } from "@/components/sections/PartnerMarquee";
import { RestaurantsTeaser } from "@/components/sections/RestaurantsTeaser";
import { Screenshots } from "@/components/sections/Screenshots";
import { Testimonials } from "@/components/sections/Testimonials";

export default function Home() {
  return (
    <>
      <Hero />
      <PartnerMarquee />
      <HowItWorks />
      <Categories />
      <Impact />
      <Features />
      <Screenshots />
      <RestaurantsTeaser />
      <Testimonials />
      <Faq />
      <FinalCta />
    </>
  );
}
