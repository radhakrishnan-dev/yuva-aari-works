import { useState, useEffect } from "react";
import { Star } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import Layout from "@/components/layout/Layout";
import { Card, CardContent } from "@/components/ui/card";

interface Testimonial {
  id: string;
  customer_name: string;
  review_text: string;
  rating: number;
  customer_photo_url: string;
  screenshot_url: string;
}

const Testimonials = () => {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const placeholderTestimonials: Testimonial[] = [
    { id: "1", customer_name: "Priya Sharma", review_text: "Absolutely stunning work! The bridal blouse they made for me was beyond my expectations. Every detail was perfect.", rating: 5, customer_photo_url: "", screenshot_url: "" },
    { id: "2", customer_name: "Anjali Patel", review_text: "I've been getting my blouses stitched here for years. The quality and craftsmanship is unmatched.", rating: 5, customer_photo_url: "", screenshot_url: "" },
    { id: "3", customer_name: "Deepa Krishnan", review_text: "The lehenga work they did for my daughter's wedding was exceptional. Highly recommended!", rating: 5, customer_photo_url: "", screenshot_url: "" },
  ];

  const displayTestimonials = testimonials.length > 0 ? testimonials : placeholderTestimonials;

  useEffect(() => {
    const fetchTestimonials = async () => {
      try {
        const { data, error } = await supabase
          .from("testimonials")
          .select("*")
          .eq("is_visible", true)
          .order("display_order", { ascending: true });

        if (error) throw error;
        if (data && data.length > 0) setTestimonials(data);
      } catch (error) {
        console.log("Using placeholder testimonials");
      } finally {
        setIsLoading(false);
      }
    };

    fetchTestimonials();
  }, []);

  return (
    <Layout>
      {/* Hero */}
      <section className="bg-primary py-12 md:py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="font-display text-3xl md:text-5xl font-bold text-primary-foreground mb-4">Customer Reviews</h1>
          <p className="text-primary-foreground/80 max-w-2xl mx-auto">See what our happy customers have to say about our work</p>
        </div>
      </section>

      {/* Testimonials Grid */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4">
          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => <div key={i} className="h-48 bg-muted rounded-lg animate-pulse" />)}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayTestimonials.map((testimonial) => (
                <Card key={testimonial.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    {/* Rating */}
                    <div className="flex gap-1 mb-4">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`w-5 h-5 ${i < testimonial.rating ? "text-accent fill-accent" : "text-muted"}`} />
                      ))}
                    </div>

                    {/* Review Text */}
                    <p className="text-muted-foreground mb-4 leading-relaxed">"{testimonial.review_text}"</p>

                    {/* Screenshot if available */}
                    {testimonial.screenshot_url && (
                      <div className="mb-4 rounded-lg overflow-hidden border">
                        <img src={testimonial.screenshot_url} alt="WhatsApp review" className="w-full" />
                      </div>
                    )}

                    {/* Customer Info */}
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">
                        {testimonial.customer_name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{testimonial.customer_name}</p>
                        <p className="text-sm text-muted-foreground">Verified Customer</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default Testimonials;
