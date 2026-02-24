import { Link } from "react-router-dom";
import { Share2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useSettings } from "@/contexts/SettingsContext";
import { openServiceEnquiry, shareService } from "@/lib/whatsapp";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface Service {
  id: string;
  name: string;
  short_description: string;
  price: number;
  images: string[];
  category: string;
}

interface ServiceCardProps {
  service: Service;
}

const ServiceCard = ({ service }: ServiceCardProps) => {
  const { settings } = useSettings();
  const imageUrl = service.images?.[0] || "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80";

  const handleInterestedClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!settings.whatsappNumber) {
      toast({
        title: "WhatsApp not configured",
        description: "Please contact us through the contact page",
        variant: "destructive",
      });
      return;
    }

    // Log the enquiry
    try {
      await supabase.from("enquiries").insert({
        service_id: service.id,
        service_name: service.name,
        service_price: service.price,
        source: "whatsapp_click",
      });
    } catch (error) {
      console.log("Error logging enquiry:", error);
    }

    // Open WhatsApp
    openServiceEnquiry(settings.whatsappNumber, {
      name: service.name,
      price: service.price.toString(),
      description: service.short_description,
    });
  };

  const handleShareClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const success = await shareService(service.id, service.name);
    if (success) {
      toast({
        title: "Link copied!",
        description: "Service link copied to clipboard",
      });
    }
  };

  return (
    <Card className="group overflow-hidden border-0 shadow-md hover:shadow-xl transition-all duration-300">
      <Link to={`/services/${service.id}`}>
        {/* Image Container */}
        <div className="relative aspect-[3/4] overflow-hidden">
          <img
            src={imageUrl}
            alt={service.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          {/* Overlay on hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          {/* Share button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={handleShareClick}
            className="absolute top-3 right-3 h-9 w-9 bg-white/90 hover:bg-white text-foreground rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-all duration-300"
          >
            <Share2 className="w-4 h-4" />
          </Button>
        </div>

        {/* Content */}
        <CardContent className="p-4">
          <h3 className="font-display text-lg font-semibold text-foreground mb-1 line-clamp-1">
            {service.name}
          </h3>
          <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
            {service.short_description}
          </p>
          
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs text-muted-foreground">Starting from</span>
              <p className="font-semibold text-primary">
                ₹{service.price.toLocaleString("en-IN")}
              </p>
            </div>
          </div>
        </CardContent>
      </Link>

      {/* Interested Button */}
      <div className="px-4 pb-4">
        <Button 
          onClick={handleInterestedClick}
          className="w-full touch-target bg-[#25D366] hover:bg-[#20BA5C]"
          size="sm"
        >
          <MessageCircle className="w-4 h-4 mr-2" />
          Interested
        </Button>
      </div>
    </Card>
  );
};

export default ServiceCard;
