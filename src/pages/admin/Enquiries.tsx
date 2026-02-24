import { useState, useEffect } from "react";
import { MessageCircle, Trash2 } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { getWhatsAppUrl } from "@/lib/constants";
import { useSettings } from "@/contexts/SettingsContext";
import { toast } from "@/hooks/use-toast";

interface Enquiry {
  id: string;
  service_name: string;
  service_price: number | null;
  customer_name: string;
  customer_phone: string;
  customer_message: string;
  source: string;
  created_at: string;
}

const AdminEnquiries = () => {
  const { settings } = useSettings();
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchEnquiries = async () => {
    const { data, error } = await supabase
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) setEnquiries(data);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchEnquiries();
  }, []);

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("enquiries").delete().eq("id", id);
    if (error) {
      toast({ title: "Error", description: "Failed to delete enquiry", variant: "destructive" });
    } else {
      toast({ title: "Deleted", description: "Enquiry removed successfully" });
      fetchEnquiries();
    }
  };

  const handleReply = (enquiry: Enquiry) => {
    const phone = enquiry.customer_phone || settings.whatsappNumber;
    if (!phone) return;
    const message = `Hi ${enquiry.customer_name || "there"}! Thank you for your interest in ${enquiry.service_name}. `;
    window.open(getWhatsAppUrl(phone, message), "_blank");
  };

  return (
    <AdminLayout title="Enquiries">
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => <div key={i} className="h-24 bg-muted rounded-lg animate-pulse" />)}
        </div>
      ) : enquiries.length === 0 ? (
        <Card>
          <CardContent className="p-6">
            <p className="text-muted-foreground text-center py-8">No enquiries yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {enquiries.map((enquiry) => (
            <Card key={enquiry.id}>
              <CardContent className="p-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold">{enquiry.service_name}</span>
                      {enquiry.service_price && (
                        <span className="text-sm text-muted-foreground">₹{enquiry.service_price.toLocaleString("en-IN")}</span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {enquiry.customer_name || "Anonymous"} {enquiry.customer_phone && `• ${enquiry.customer_phone}`}
                    </p>
                    {enquiry.customer_message && (
                      <p className="text-sm mt-2 text-foreground">{enquiry.customer_message}</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-2">
                      {new Date(enquiry.created_at).toLocaleString()} • {enquiry.source}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {(enquiry.customer_phone || settings.whatsappNumber) && (
                      <Button size="sm" onClick={() => handleReply(enquiry)} className="bg-[#25D366] hover:bg-[#20BA5C]">
                        <MessageCircle className="w-4 h-4 mr-2" />
                        Reply
                      </Button>
                    )}
                    <Button size="sm" variant="destructive" onClick={() => handleDelete(enquiry.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminEnquiries;
