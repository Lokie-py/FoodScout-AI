import { AiAssistantSection } from "@/components/AiAssistantSection";
import { FoodCategoriesSection } from "@/components/FoodCategoriesSection";
import { Footer } from "@/components/Footer";
import { HeroSection } from "@/components/HeroSection";
import { HowItWorksSection } from "@/components/HowItWorksSection";
import { Navbar } from "@/components/Navbar";
import { WhyChooseSection } from "@/components/WhyChooseSection";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-cream text-charcoal">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <HowItWorksSection />
        <FoodCategoriesSection />
        <AiAssistantSection />
        <WhyChooseSection />
      </main>
      <Footer />
    </div>
  );
}
