import Layout from "@/components/layout/Layout";
import HeroSlider from "@/components/home/HeroSlider";
import AboutSection from "@/components/home/AboutSection";
import FeaturedServices from "@/components/home/FeaturedServices";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import CTASection from "@/components/home/CTASection";
import { useSettings } from "@/contexts/SettingsContext";
import { useEffect } from "react";

const Index = () => {
  const { settings } = useSettings();

  // Update document title and meta
  useEffect(() => {
    document.title = settings.seoTitle || "YUVA AARI WORKS - Premium Handmade Embroidery";
    
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute("content", settings.seoDescription || "");
    }
  }, [settings]);

  return (
    <Layout>
      <HeroSlider />
      <AboutSection />
      <FeaturedServices />
      <WhyChooseUs />
      <CTASection />
    </Layout>
  );
};

export default Index;
