import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Share2, MessageCircle, ChevronLeft, ChevronRight, Play } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import Layout from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { useSettings } from "@/contexts/SettingsContext";
import { openServiceEnquiry, shareService } from "@/lib/whatsapp";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import ServiceCard from "@/components/services/ServiceCard";

interface ServiceDetail {
  id: string;
  name: string;
  description: string;
  short_description: string;
  price: number;
  price_type: string;
  images: string[];
  category: string;
}

interface RelatedService {
  id: string;
  name: string;
  short_description: string;
  price: number;
  images: string[];
  category: string;
}

const ServiceDetailPage = () => {
  const { id } = useParams();
  const { settings } = useSettings();
  const [service, setService] = useState<ServiceDetail | null>(null);
  const [relatedServices, setRelatedServices] = useState<RelatedService[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  // Sample placeholder services for demo
  const placeholderServices: RelatedService[] = [
    { id: "p1", name: "Bridal Blouse Design", short_description: "Exquisite handcrafted bridal blouse with intricate Aari work", price: 15000, images: ["https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80"], category: "womens" },
    { id: "p2", name: "Designer Saree Work", short_description: "Beautiful embroidery work on premium sarees", price: 8000, images: ["https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600&q=80"], category: "womens" },
    { id: "p3", name: "Men's Kurta Design", short_description: "Traditional men's kurta embroidery designs", price: 6000, images: ["https://images.unsplash.com/photo-1594040226829-7f251ab46d80?w=600&q=80"], category: "mens" },
    { id: "p4", name: "Kids Dress Embroidery", short_description: "Adorable embroidery for kids clothing", price: 3000, images: ["https://images.unsplash.com/photo-1617627143233-46ca3c5bc2ca?w=600&q=80"], category: "kids" },
  ];

  // Sample service for placeholder view
  const placeholderService: ServiceDetail = {
    id: id || "1",
    name: id === "1" ? "Bridal Blouse Design" : id === "2" ? "Designer Saree Work" : id === "3" ? "Men's Kurta Design" : "Premium Embroidery",
    short_description: "Exquisite handcrafted embroidery with intricate Aari work and traditional designs",
    description: "Experience the finest craftsmanship with our premium embroidery services. Each piece is meticulously handcrafted by skilled artisans with decades of experience. We use only the highest quality threads, beads, and materials to ensure your garment looks stunning and lasts for years.\n\nOur designs blend traditional Aari techniques with contemporary aesthetics, creating unique pieces that are perfect for weddings, festivals, and special occasions. Whether you want intricate floral patterns, geometric designs, or custom motifs, we bring your vision to life with exceptional attention to detail.",
    price: 15000,
    price_type: "starting_from",
    images: [
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80",
      "https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=800&q=80",
      "https://images.unsplash.com/photo-1594040226829-7f251ab46d80?w=800&q=80"
    ],
    category: "womens"
  };

  useEffect(() => {
    const fetchService = async () => {
      if (!id) return;

      try {
        // Fetch current service
        const { data: serviceData, error: serviceError } = await supabase
          .from("services")
          .select("*")
          .eq("id", id)
          .maybeSingle();

        if (serviceError) throw serviceError;
        
        if (serviceData) {
          setService(serviceData);
          
          // Fetch related services (same category, excluding current)
          const { data: relatedData } = await supabase
            .from("services")
            .select("id, name, short_description, price, images, category")
            .eq("category", serviceData.category)
            .eq("is_published", true)
            .neq("id", id)
            .limit(4);

          if (relatedData && relatedData.length > 0) {
            setRelatedServices(relatedData);
          }
        } else {
          // Use placeholder if not found in DB
          setService(placeholderService);
          setRelatedServices(placeholderServices.filter(s => s.id !== id).slice(0, 4));
        }
      } catch (error) {
        console.log("Using placeholder service:", error);
        setService(placeholderService);
        setRelatedServices(placeholderServices.filter(s => s.id !== id).slice(0, 4));
      } finally {
        setIsLoading(false);
      }
    };

    fetchService();
    setCurrentMediaIndex(0);
    window.scrollTo(0, 0);
  }, [id]);

  const handleInterestedClick = async () => {
    if (!service) return;

    if (!settings.whatsappNumber) {
      toast({
        title: "WhatsApp not configured",
        description: "Please contact us through the contact page",
        variant: "destructive",
      });
      return;
    }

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

    openServiceEnquiry(settings.whatsappNumber, {
      name: service.name,
      price: service.price.toString(),
      description: service.short_description,
    });
  };

  const handleShareClick = async () => {
    if (!service) return;
    const success = await shareService(service.id, service.name);
    if (success) {
      toast({ title: "Link copied!", description: "Service link copied to clipboard" });
    }
  };

  const images = service?.images?.length ? service.images : ["https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80"];
  const nextMedia = () => setCurrentMediaIndex((prev) => (prev + 1) % images.length);
  const prevMedia = () => setCurrentMediaIndex((prev) => (prev - 1 + images.length) % images.length);

  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-screen">
          {/* Hero Skeleton */}
          <div className="bg-gradient-to-br from-primary/5 to-secondary/10 py-8 md:py-16">
            <div className="container mx-auto px-4">
              <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
                <div className="aspect-[4/3] bg-muted rounded-2xl animate-pulse" />
                <div className="space-y-4">
                  <div className="h-10 bg-muted rounded w-3/4 animate-pulse" />
                  <div className="h-6 bg-muted rounded w-1/3 animate-pulse" />
                  <div className="space-y-2">
                    <div className="h-4 bg-muted rounded animate-pulse" />
                    <div className="h-4 bg-muted rounded animate-pulse" />
                    <div className="h-4 bg-muted rounded w-2/3 animate-pulse" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!service) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="font-display text-2xl font-bold mb-4">Service Not Found</h1>
          <p className="text-muted-foreground mb-6">The service you're looking for doesn't exist.</p>
          <Link to="/services">
            <Button><ArrowLeft className="w-4 h-4 mr-2" />Back to Services</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  // Get display related services
  const displayRelated = relatedServices.length > 0 ? relatedServices : placeholderServices.filter(s => s.category === service.category && s.id !== service.id).slice(0, 4);

  return (
    <Layout>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/5 via-background to-secondary/10 py-6 md:py-12 lg:py-16">
        <div className="container mx-auto px-4">
          {/* Back Button */}
          <Link to="/services" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Services
          </Link>

          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-start">
            {/* Left: Media Gallery */}
            <div className="space-y-4">
              {/* Main Image/Video */}
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-muted shadow-xl">
                <img 
                  src={images[currentMediaIndex]} 
                  alt={service.name} 
                  className="w-full h-full object-cover"
                />
                
                {/* Navigation Arrows */}
                {images.length > 1 && (
                  <>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={prevMedia} 
                      className="absolute left-3 top-1/2 -translate-y-1/2 bg-background/90 hover:bg-background h-10 w-10 rounded-full shadow-lg"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={nextMedia} 
                      className="absolute right-3 top-1/2 -translate-y-1/2 bg-background/90 hover:bg-background h-10 w-10 rounded-full shadow-lg"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </Button>
                  </>
                )}

                {/* Image Counter */}
                {images.length > 1 && (
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-background/80 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-medium">
                    {currentMediaIndex + 1} / {images.length}
                  </div>
                )}
              </div>

              {/* Thumbnail Strip */}
              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                  {images.map((img, index) => (
                    <button 
                      key={index} 
                      onClick={() => setCurrentMediaIndex(index)} 
                      className={cn(
                        "relative w-20 h-20 rounded-lg overflow-hidden shrink-0 border-2 transition-all",
                        index === currentMediaIndex 
                          ? "border-primary ring-2 ring-primary/20" 
                          : "border-transparent opacity-60 hover:opacity-100"
                      )}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Service Details */}
            <div className="space-y-6 lg:sticky lg:top-24">
              {/* Category Badge */}
              <span className="inline-block px-3 py-1 bg-primary/10 text-primary text-sm font-medium rounded-full capitalize">
                {service.category.replace(/_/g, ' ')}
              </span>

              {/* Title */}
              <h1 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-foreground leading-tight">
                {service.name}
              </h1>

              {/* Price */}
              <div className="flex items-baseline gap-2">
                <span className="text-sm text-muted-foreground">
                  {service.price_type === "starting_from" ? "Starting from" : "Price"}
                </span>
                <span className="font-display text-3xl md:text-4xl font-bold text-primary">
                  ₹{service.price.toLocaleString("en-IN")}
                </span>
              </div>

              {/* Description */}
              <div className="prose prose-gray max-w-none">
                <p className="text-muted-foreground text-base md:text-lg leading-relaxed">
                  {service.short_description}
                </p>
                {service.description && service.description !== service.short_description && (
                  <p className="text-muted-foreground leading-relaxed mt-4 whitespace-pre-line">
                    {service.description}
                  </p>
                )}
              </div>

              {/* Features */}
              <div className="grid grid-cols-2 gap-4 py-4 border-y border-border">
                <div className="text-center p-3 bg-muted/50 rounded-lg">
                  <p className="font-semibold text-foreground">Handcrafted</p>
                  <p className="text-sm text-muted-foreground">100% Handmade</p>
                </div>
                <div className="text-center p-3 bg-muted/50 rounded-lg">
                  <p className="font-semibold text-foreground">Premium</p>
                  <p className="text-sm text-muted-foreground">Quality Materials</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                <Button 
                  onClick={handleInterestedClick} 
                  size="lg" 
                  className="flex-1 touch-target bg-[#25D366] hover:bg-[#20BA5C] text-white font-semibold text-lg h-14"
                >
                  <MessageCircle className="w-5 h-5 mr-2" />
                  I'm Interested
                </Button>
                <Button 
                  onClick={handleShareClick} 
                  variant="outline" 
                  size="lg" 
                  className="touch-target h-14"
                >
                  <Share2 className="w-5 h-5 mr-2" />
                  Share
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Services Section */}
      {displayRelated.length > 0 && (
        <section className="py-12 md:py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground">
                  Similar Services
                </h2>
                <p className="text-muted-foreground mt-1">
                  You might also like these
                </p>
              </div>
              <Link to="/services">
                <Button variant="outline" size="sm">
                  View All
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {displayRelated.map((relatedService) => (
                <ServiceCard key={relatedService.id} service={relatedService} />
              ))}
            </div>
          </div>
        </section>
      )}
    </Layout>
  );
};

export default ServiceDetailPage;
