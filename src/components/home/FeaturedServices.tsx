import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import ServiceCard from "@/components/services/ServiceCard";
import { supabase } from "@/integrations/supabase/client";
import { SERVICE_FILTER_CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface Service {
  id: string;
  name: string;
  short_description: string;
  price: number;
  images: string[];
  category: string;
}

const FeaturedServices = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("all");

  // Placeholder services with proper categories
  const placeholderServices: Service[] = [
    {
      id: "1",
      name: "Bridal Blouse Design",
      short_description: "Exquisite handcrafted bridal blouse with intricate Aari work",
      price: 15000,
      images: ["https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80"],
      category: "womens",
    },
    {
      id: "2",
      name: "Designer Saree Work",
      short_description: "Beautiful embroidery work on premium sarees",
      price: 8000,
      images: ["https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600&q=80"],
      category: "womens",
    },
    {
      id: "3",
      name: "Men's Kurta Embroidery",
      short_description: "Traditional and contemporary kurta designs for men",
      price: 6000,
      images: ["https://images.unsplash.com/photo-1594040226829-7f251ab46d80?w=600&q=80"],
      category: "mens",
    },
    {
      id: "4",
      name: "Kids Dress Embroidery",
      short_description: "Adorable embroidery work for kids clothing",
      price: 3000,
      images: ["https://images.unsplash.com/photo-1617627143233-46ca3c5bc2ca?w=600&q=80"],
      category: "kids",
    },
  ];

  const displayServices = services.length > 0 ? services : placeholderServices;
  
  const filteredServices = activeFilter === "all" 
    ? displayServices 
    : displayServices.filter(s => s.category === activeFilter);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const { data, error } = await supabase
          .from("services")
          .select("id, name, short_description, price, images, category")
          .eq("is_featured", true)
          .eq("is_published", true)
          .order("display_order", { ascending: true })
          .limit(8);

        if (error) throw error;
        if (data && data.length > 0) {
          setServices(data);
        }
      } catch (error) {
        console.log("Using placeholder services");
      } finally {
        setIsLoading(false);
      }
    };

    fetchServices();
  }, []);

  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-4 mb-4">
              <div className="h-px w-12 bg-accent" />
              <span className="text-accent font-medium text-sm tracking-widest uppercase">
                Our Services
              </span>
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">
              Featured Collections
            </h2>
          </div>
          <Link to="/services">
            <Button variant="outline" className="group">
              View All Services
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-6 scrollbar-hide">
          {SERVICE_FILTER_CATEGORIES.map((filter) => (
            <Button
              key={filter.value}
              variant={activeFilter === filter.value ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveFilter(filter.value)}
              className={cn(
                "whitespace-nowrap",
                activeFilter === filter.value && "bg-primary"
              )}
            >
              {filter.label}
            </Button>
          ))}
        </div>

        {/* Services Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aspect-[3/4] bg-muted rounded-lg animate-pulse" />
            ))}
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No services found in this category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {filteredServices.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedServices;
