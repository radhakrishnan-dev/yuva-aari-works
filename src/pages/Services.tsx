import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import Layout from "@/components/layout/Layout";
import ServiceCard from "@/components/services/ServiceCard";
import { Button } from "@/components/ui/button";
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

const Services = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("all");

  // Placeholder services
  const placeholderServices: Service[] = [
    { id: "1", name: "Bridal Blouse Design", short_description: "Exquisite handcrafted bridal blouse with intricate Aari work", price: 15000, images: ["https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80"], category: "womens" },
    { id: "2", name: "Designer Saree Work", short_description: "Beautiful embroidery work on premium sarees", price: 8000, images: ["https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600&q=80"], category: "womens" },
    { id: "3", name: "Men's Kurta Design", short_description: "Traditional men's kurta embroidery designs", price: 6000, images: ["https://images.unsplash.com/photo-1594040226829-7f251ab46d80?w=600&q=80"], category: "mens" },
    { id: "4", name: "Kids Dress Embroidery", short_description: "Adorable embroidery for kids clothing", price: 3000, images: ["https://images.unsplash.com/photo-1617627143233-46ca3c5bc2ca?w=600&q=80"], category: "kids" },
    { id: "5", name: "Lehenga Embroidery", short_description: "Traditional and contemporary lehenga designs", price: 20000, images: ["https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80"], category: "womens" },
    { id: "6", name: "Custom Design", short_description: "Bring your own design to life", price: 4000, images: ["https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600&q=80"], category: "other" },
  ];

  const displayServices = services.length > 0 ? services : placeholderServices;

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const { data, error } = await supabase
          .from("services")
          .select("id, name, short_description, price, images, category")
          .eq("is_published", true)
          .order("display_order", { ascending: true });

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

  const filteredServices = activeFilter === "all" 
    ? displayServices 
    : displayServices.filter(s => s.category === activeFilter);

  return (
    <Layout>
      {/* Hero */}
      <section className="bg-primary py-12 md:py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="font-display text-3xl md:text-5xl font-bold text-primary-foreground mb-4">
            Our Services
          </h1>
          <p className="text-primary-foreground/80 max-w-2xl mx-auto">
            Discover our range of premium Aari embroidery services, handcrafted with love and precision
          </p>
        </div>
      </section>

      {/* Category Filter */}
      <section className="sticky top-16 md:top-20 z-30 bg-background border-b py-4">
        <div className="container mx-auto px-4">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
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
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-8 md:py-12">
        <div className="container mx-auto px-4">
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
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
    </Layout>
  );
};

export default Services;
