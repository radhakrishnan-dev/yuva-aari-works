import { useState, useEffect } from "react";
import { Save } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useSettings } from "@/contexts/SettingsContext";
import { toast } from "@/hooks/use-toast";

const AdminSettings = () => {
  const { settings, refreshSettings } = useSettings();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    whatsapp_number: "",
    phone_number: "",
    business_hours: "",
    address: "",
    map_url: "",
    home_intro_text: "",
    seo_title: "",
    seo_description: "",
  });

  useEffect(() => {
    setFormData({
      whatsapp_number: settings.whatsappNumber,
      phone_number: settings.phoneNumber,
      business_hours: settings.businessHours,
      address: settings.address,
      map_url: settings.mapUrl,
      home_intro_text: settings.homeIntroText,
      seo_title: settings.seoTitle,
      seo_description: settings.seoDescription,
    });
  }, [settings]);

  const handleSave = async () => {
    setIsLoading(true);
    try {
      // Get the settings row id first
      const { data: existingSettings } = await supabase.from("settings").select("id").limit(1).single();
      
      if (existingSettings) {
        const { error } = await supabase.from("settings").update(formData).eq("id", existingSettings.id);
        if (error) throw error;
      }

      await refreshSettings();
      toast({ title: "Settings saved!", description: "Your changes have been saved successfully." });
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AdminLayout title="Settings">
      <div className="space-y-6">
        {/* Contact Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="whatsapp">WhatsApp Number</Label>
                <Input id="whatsapp" value={formData.whatsapp_number} onChange={(e) => setFormData({ ...formData, whatsapp_number: e.target.value })} placeholder="+91 98765 43210" className="mt-1" />
                <p className="text-xs text-muted-foreground mt-1">Include country code (e.g., +91)</p>
              </div>
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" value={formData.phone_number} onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })} placeholder="+91 98765 43210" className="mt-1" />
              </div>
            </div>
            <div>
              <Label htmlFor="hours">Business Hours</Label>
              <Input id="hours" value={formData.business_hours} onChange={(e) => setFormData({ ...formData, business_hours: e.target.value })} placeholder="Mon - Sat: 9:00 AM - 7:00 PM" className="mt-1" />
            </div>
            <div>
              <Label htmlFor="address">Address</Label>
              <Input id="address" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} placeholder="Your business address" className="mt-1" />
            </div>
            <div>
              <Label htmlFor="map">Google Maps Embed URL (Optional)</Label>
              <Input id="map" value={formData.map_url} onChange={(e) => setFormData({ ...formData, map_url: e.target.value })} placeholder="https://www.google.com/maps/embed?..." className="mt-1" />
            </div>
          </CardContent>
        </Card>

        {/* Content Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Homepage Content</CardTitle>
          </CardHeader>
          <CardContent>
            <div>
              <Label htmlFor="intro">Introduction Text</Label>
              <Textarea id="intro" value={formData.home_intro_text} onChange={(e) => setFormData({ ...formData, home_intro_text: e.target.value })} rows={3} className="mt-1" />
            </div>
          </CardContent>
        </Card>

        {/* SEO Settings */}
        <Card>
          <CardHeader>
            <CardTitle>SEO Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="seo_title">Meta Title</Label>
              <Input id="seo_title" value={formData.seo_title} onChange={(e) => setFormData({ ...formData, seo_title: e.target.value })} placeholder="YUVA AARI WORKS - Premium Embroidery" className="mt-1" />
            </div>
            <div>
              <Label htmlFor="seo_desc">Meta Description</Label>
              <Textarea id="seo_desc" value={formData.seo_description} onChange={(e) => setFormData({ ...formData, seo_description: e.target.value })} rows={2} className="mt-1" />
            </div>
          </CardContent>
        </Card>

        <Button onClick={handleSave} disabled={isLoading} size="lg">
          <Save className="w-4 h-4 mr-2" />
          {isLoading ? "Saving..." : "Save Settings"}
        </Button>
      </div>
    </AdminLayout>
  );
};

export default AdminSettings;
