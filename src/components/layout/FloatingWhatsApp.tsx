import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSettings } from "@/contexts/SettingsContext";
import { openGeneralEnquiry } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

const FloatingWhatsApp = () => {
  const { settings } = useSettings();

  // Don't show if no WhatsApp number is configured
  if (!settings.whatsappNumber) {
    return null;
  }

  const handleClick = () => {
    openGeneralEnquiry(settings.whatsappNumber);
  };

  return (
    <div className="fixed bottom-6 right-4 z-50 md:bottom-8 md:right-6">
      <Button
        onClick={handleClick}
        size="lg"
        className={cn(
          "h-14 w-14 md:h-16 md:w-16 rounded-full shadow-lg",
          "bg-[#25D366] hover:bg-[#20BA5C] text-white",
          "animate-bounce-gentle hover:animate-none",
          "transition-all duration-300 hover:scale-110",
          "touch-target"
        )}
        aria-label="Chat on WhatsApp"
      >
        <MessageCircle className="w-7 h-7 md:w-8 md:h-8" />
      </Button>
      
      {/* Tooltip for desktop */}
      <div className="hidden md:block absolute bottom-full right-0 mb-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="bg-foreground text-background text-sm px-3 py-1.5 rounded-lg whitespace-nowrap shadow-lg">
          Chat with us
        </div>
      </div>
    </div>
  );
};

export default FloatingWhatsApp;
