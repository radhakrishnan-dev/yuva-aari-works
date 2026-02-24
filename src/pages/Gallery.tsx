import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import Layout from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { GALLERY_CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface GalleryItem {
  id: string;
  image_url: string;
  title: string;
  category: string;
}

const Gallery = () => {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedImage, setSelectedImage] = useState<GalleryItem | null>(null);

  const placeholderItems: GalleryItem[] = [
    { id: "1", image_url: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80", title: "Bridal Blouse", category: "Bridal" },
    { id: "2", image_url: "https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600&q=80", title: "Designer Saree", category: "Saree" },
    { id: "3", image_url: "https://images.unsplash.com/photo-1594040226829-7f251ab46d80?w=600&q=80", title: "Lehenga Work", category: "Lehenga" },
    { id: "4", image_url: "https://images.unsplash.com/photo-1617627143233-46ca3c5bc2ca?w=600&q=80", title: "Kurti Design", category: "Kurti" },
    { id: "5", image_url: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80", title: "Party Blouse", category: "Blouse" },
    { id: "6", image_url: "https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600&q=80", title: "Wedding Collection", category: "Bridal" },
  ];

  const displayItems = items.length > 0 ? items : placeholderItems;

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const { data, error } = await supabase
          .from("gallery_items")
          .select("*")
          .eq("is_visible", true)
          .order("display_order", { ascending: true });

        if (error) throw error;
        if (data && data.length > 0) setItems(data);
      } catch (error) {
        console.log("Using placeholder gallery");
      } finally {
        setIsLoading(false);
      }
    };

    fetchGallery();
  }, []);

  const filteredItems = activeCategory === "All" 
    ? displayItems 
    : displayItems.filter(item => item.category === activeCategory);

  return (
    <Layout>
      {/* Hero */}
      <section className="bg-primary py-12 md:py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="font-display text-3xl md:text-5xl font-bold text-primary-foreground mb-4">Our Gallery</h1>
          <p className="text-primary-foreground/80 max-w-2xl mx-auto">Browse through our collection of handcrafted embroidery work</p>
        </div>
      </section>

      {/* Category Filter */}
      <section className="sticky top-16 md:top-20 z-30 bg-background border-b py-4">
        <div className="container mx-auto px-4">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {GALLERY_CATEGORIES.map((category) => (
              <Button key={category} variant={activeCategory === category ? "default" : "outline"} size="sm" onClick={() => setActiveCategory(category)} className="whitespace-nowrap">
                {category}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="py-8 md:py-12">
        <div className="container mx-auto px-4">
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="aspect-square bg-muted rounded-lg animate-pulse" />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredItems.map((item) => (
                <button key={item.id} onClick={() => setSelectedImage(item)} className="group relative aspect-square rounded-lg overflow-hidden">
                  <img src={item.image_url} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-end">
                    <div className="p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <p className="text-white font-medium">{item.title}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox */}
      {selectedImage && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4" onClick={() => setSelectedImage(null)}>
          <Button variant="ghost" size="icon" className="absolute top-4 right-4 text-white hover:bg-white/20" onClick={() => setSelectedImage(null)}>
            <X className="w-6 h-6" />
          </Button>
          <img src={selectedImage.image_url} alt={selectedImage.title} className="max-w-full max-h-[90vh] object-contain rounded-lg" onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </Layout>
  );
};

export default Gallery;
