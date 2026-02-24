import { useState } from "react";
import { Phone, MessageCircle, MapPin, Clock, Send } from "lucide-react";
import Layout from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { useSettings } from "@/contexts/SettingsContext";
import { getPhoneUrl, getWhatsAppUrl } from "@/lib/constants";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

const Contact = () => {
  const { settings } = useSettings();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    service: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await supabase.from("enquiries").insert({
        customer_name: formData.name,
        customer_phone: formData.phone,
        customer_message: formData.message,
        service_name: formData.service || "General Enquiry",
        source: "contact_form",
      });

      toast({ title: "Message sent!", description: "We'll get back to you soon." });
      setFormData({ name: "", phone: "", service: "", message: "" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to send message. Please try again.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Layout>
      {/* Hero */}
      <section className="bg-primary py-12 md:py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="font-display text-3xl md:text-5xl font-bold text-primary-foreground mb-4">Contact Us</h1>
          <p className="text-primary-foreground/80 max-w-2xl mx-auto">Get in touch with us for enquiries, orders, or custom designs</p>
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Contact Form */}
            <div>
              <h2 className="font-display text-2xl font-bold mb-6">Send us a Message</h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <Label htmlFor="name">Your Name</Label>
                  <Input id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Enter your name" required className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input id="phone" type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="Enter your phone number" required className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="service">Service Interested In (Optional)</Label>
                  <Input id="service" value={formData.service} onChange={(e) => setFormData({ ...formData, service: e.target.value })} placeholder="e.g., Bridal Blouse, Saree Work" className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="message">Message</Label>
                  <Textarea id="message" value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} placeholder="Tell us about your requirements..." rows={4} required className="mt-1" />
                </div>
                <Button type="submit" size="lg" className="w-full touch-target" disabled={isSubmitting}>
                  <Send className="w-4 h-4 mr-2" />
                  {isSubmitting ? "Sending..." : "Send Message"}
                </Button>
              </form>
            </div>

            {/* Contact Info */}
            <div className="space-y-6">
              <h2 className="font-display text-2xl font-bold mb-6">Get in Touch</h2>
              
              <div className="grid gap-4">
                {settings.phoneNumber && (
                  <Card>
                    <CardContent className="flex items-center gap-4 p-4">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <Phone className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground">Call Us</p>
                        <a href={getPhoneUrl(settings.phoneNumber)} className="font-semibold text-foreground hover:text-primary">{settings.phoneNumber}</a>
                      </div>
                      <Button asChild size="sm" variant="outline">
                        <a href={getPhoneUrl(settings.phoneNumber)}>Call Now</a>
                      </Button>
                    </CardContent>
                  </Card>
                )}

                {settings.whatsappNumber && (
                  <Card>
                    <CardContent className="flex items-center gap-4 p-4">
                      <div className="w-12 h-12 rounded-full bg-[#25D366]/10 flex items-center justify-center">
                        <MessageCircle className="w-5 h-5 text-[#25D366]" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground">WhatsApp</p>
                        <p className="font-semibold text-foreground">{settings.whatsappNumber}</p>
                      </div>
                      <Button asChild size="sm" className="bg-[#25D366] hover:bg-[#20BA5C]">
                        <a href={getWhatsAppUrl(settings.whatsappNumber, "Hello! I have an enquiry.")} target="_blank" rel="noopener noreferrer">Chat</a>
                      </Button>
                    </CardContent>
                  </Card>
                )}

                <Card>
                  <CardContent className="flex items-start gap-4 p-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Address</p>
                      <p className="font-semibold text-foreground">{settings.address}</p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="flex items-start gap-4 p-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <Clock className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Business Hours</p>
                      <p className="font-semibold text-foreground">{settings.businessHours}</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Map */}
              {settings.mapUrl && (
                <div className="mt-6 rounded-lg overflow-hidden border h-64">
                  <iframe src={settings.mapUrl} width="100%" height="100%" style={{ border: 0 }} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Contact;
