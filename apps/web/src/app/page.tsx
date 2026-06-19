import { Navbar } from "@/components/site/navbar";
import { HeroSection } from "@/components/site/hero";
import { SkillGridSection } from "@/components/site/skill-grid";
import { SkillConstellationClient } from "@/components/site/skill-constellation-client";
import { HowItWorksSection } from "@/components/site/how-it-works";
import { ComparisonSection } from "@/components/site/comparison";
import { CliDemoSection } from "@/components/site/cli-demo";
import { PlatformsSection } from "@/components/site/platforms";
import { PricingSection } from "@/components/site/pricing";
import { CtaSection } from "@/components/site/cta";
import { Footer } from "@/components/site/footer";

export default function HomePage() {
  return (
    <main className="relative min-h-screen bg-bg text-ink">
      <Navbar />
      <HeroSection />
      <SkillGridSection />
      <SkillConstellationClient />
      <HowItWorksSection />
      <CliDemoSection />
      <ComparisonSection />
      <PlatformsSection />
      <PricingSection />
      <CtaSection />
      <Footer />
    </main>
  );
}
