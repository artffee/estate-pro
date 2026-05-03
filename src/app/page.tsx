import { Nav } from "@/components/marketing/Nav";
import { Hero } from "@/components/marketing/Hero";
import { Stats } from "@/components/marketing/Stats";
import { Features } from "@/components/marketing/Features";
import { Showcase } from "@/components/marketing/Showcase";
import { Pipeline } from "@/components/marketing/Pipeline";
import { Pricing } from "@/components/marketing/Pricing";
import { Faq } from "@/components/marketing/Faq";
import { Cta } from "@/components/marketing/Cta";
import { Footer } from "@/components/marketing/Footer";

export default function HomePage() {
  return (
    <main className="bg-ink-900">
      <Nav />
      <Hero />
      <Stats />
      <Features />
      <Showcase />
      <Pipeline />
      <Pricing />
      <Faq />
      <Cta />
      <Footer />
    </main>
  );
}
