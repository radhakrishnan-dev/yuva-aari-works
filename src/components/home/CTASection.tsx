import { Link } from "react-router-dom";
import { ArrowRight, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSettings } from "@/contexts/SettingsContext";
import { openGeneralEnquiry } from "@/lib/whatsapp";

const CTASection = () => {
  const { settings } = useSettings();

  const handleWhatsAppClick = () => {
    if (settings.whatsappNumber) {
      openGeneralEnquiry(settings.whatsappNumber);
    }
  };

  return (
    <section className="py-16 md:py-24 bg-secondary">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            Have a design in mind? Contact us today and let's bring your vision to life with beautiful Aari embroidery.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {settings.whatsappNumber && (
              <Button 
                size="lg" 
                onClick={handleWhatsAppClick}
                className="w-full sm:w-auto touch-target bg-[#25D366] hover:bg-[#20BA5C]"
              >
                <MessageCircle className="w-5 h-5 mr-2" />
                Chat on WhatsApp
              </Button>
            )}
            <Link to="/contact" className="w-full sm:w-auto">
              <Button 
                variant="outline" 
                size="lg"
                className="w-full touch-target group"
              >
                Contact Us
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
