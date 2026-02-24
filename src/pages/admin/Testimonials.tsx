import { useState, useEffect } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Image as ImageIcon, Star, Eye, EyeOff } from "lucide-react";
import type { Database } from "@/integrations/supabase/types";

type Testimonial = Database["public"]["Tables"]["testimonials"]["Row"];

const AdminTestimonials = () => {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Testimonial | null>(null);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    customer_name: "",
    review_text: "",
    rating: 5,
    customer_photo_url: "",
    screenshot_url: "",
    is_visible: true,
  });

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const fetchTestimonials = async () => {
    const { data, error } = await supabase
      .from("testimonials")
      .select("*")
      .order("display_order", { ascending: true });
    
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      setTestimonials(data || []);
    }
    setIsLoading(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: "customer_photo_url" | "screenshot_url") => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const fileExt = file.name.split(".").pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `testimonials/${fileName}`;

    const { error: uploadError } = await supabase.storage.from("yuva-images").upload(filePath, file);

    if (uploadError) {
      toast({ title: "Upload failed", description: uploadError.message, variant: "destructive" });
      setUploading(false);
      return;
    }

    const { data: { publicUrl } } = supabase.storage.from("yuva-images").getPublicUrl(filePath);
    setFormData(prev => ({ ...prev, [field]: publicUrl }));
    setUploading(false);
  };

  const resetForm = () => {
    setFormData({
      customer_name: "",
      review_text: "",
      rating: 5,
      customer_photo_url: "",
      screenshot_url: "",
      is_visible: true,
    });
    setEditingItem(null);
  };

  const openEditDialog = (item: Testimonial) => {
    setEditingItem(item);
    setFormData({
      customer_name: item.customer_name,
      review_text: item.review_text,
      rating: item.rating || 5,
      customer_photo_url: item.customer_photo_url || "",
      screenshot_url: item.screenshot_url || "",
      is_visible: item.is_visible || true,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const itemData = {
      customer_name: formData.customer_name,
      review_text: formData.review_text,
      rating: formData.rating,
      customer_photo_url: formData.customer_photo_url,
      screenshot_url: formData.screenshot_url,
      is_visible: formData.is_visible,
    };

    if (editingItem) {
      const { error } = await supabase.from("testimonials").update(itemData).eq("id", editingItem.id);
      if (error) {
        toast({ title: "Error", description: error.message, variant: "destructive" });
      } else {
        toast({ title: "Success", description: "Testimonial updated successfully" });
        setIsDialogOpen(false);
        resetForm();
        fetchTestimonials();
      }
    } else {
      const { error } = await supabase.from("testimonials").insert({ ...itemData, display_order: testimonials.length });
      if (error) {
        toast({ title: "Error", description: error.message, variant: "destructive" });
      } else {
        toast({ title: "Success", description: "Testimonial added successfully" });
        setIsDialogOpen(false);
        resetForm();
        fetchTestimonials();
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this testimonial?")) return;
    const { error } = await supabase.from("testimonials").delete().eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Success", description: "Testimonial deleted successfully" });
      fetchTestimonials();
    }
  };

  const toggleVisible = async (item: Testimonial) => {
    const { error } = await supabase.from("testimonials").update({ is_visible: !item.is_visible }).eq("id", item.id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      fetchTestimonials();
    }
  };

  return (
    <AdminLayout title="Manage Testimonials">
      <div className="space-y-6">
        <div className="flex justify-end">
          <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button><Plus className="w-4 h-4 mr-2" /> Add Testimonial</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingItem ? "Edit Testimonial" : "Add New Testimonial"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="customer_name">Customer Name</Label>
                  <Input id="customer_name" value={formData.customer_name} onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })} required />
                </div>
                <div>
                  <Label htmlFor="review_text">Review Text</Label>
                  <Textarea id="review_text" value={formData.review_text} onChange={(e) => setFormData({ ...formData, review_text: e.target.value })} rows={4} required />
                </div>
                <div>
                  <Label>Rating</Label>
                  <div className="flex gap-1 mt-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setFormData({ ...formData, rating: star })}
                        className="p-1"
                      >
                        <Star className={`w-6 h-6 ${star <= formData.rating ? "fill-accent text-accent" : "text-muted-foreground"}`} />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <Label>Customer Photo (Optional)</Label>
                  <div className="mt-2">
                    {formData.customer_photo_url ? (
                      <div className="relative inline-block">
                        <img src={formData.customer_photo_url} alt="Customer" className="w-20 h-20 object-cover rounded-full" />
                        <Button type="button" size="sm" variant="destructive" className="absolute -top-2 -right-2 h-6 w-6 p-0 rounded-full" onClick={() => setFormData({ ...formData, customer_photo_url: "" })}>×</Button>
                      </div>
                    ) : (
                      <label className="inline-block border-2 border-dashed border-muted-foreground/25 rounded-full w-20 h-20 cursor-pointer hover:border-primary transition-colors">
                        <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, "customer_photo_url")} className="hidden" disabled={uploading} />
                        <div className="w-full h-full flex items-center justify-center">
                          <ImageIcon className="w-6 h-6 text-muted-foreground" />
                        </div>
                      </label>
                    )}
                  </div>
                </div>
                <div>
                  <Label>WhatsApp Screenshot (Optional)</Label>
                  <div className="mt-2">
                    {formData.screenshot_url ? (
                      <div className="relative">
                        <img src={formData.screenshot_url} alt="Screenshot" className="w-full max-h-48 object-contain rounded-lg border" />
                        <Button type="button" size="sm" variant="destructive" className="absolute top-2 right-2" onClick={() => setFormData({ ...formData, screenshot_url: "" })}>Remove</Button>
                      </div>
                    ) : (
                      <label className="block border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center cursor-pointer hover:border-primary transition-colors">
                        <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, "screenshot_url")} className="hidden" disabled={uploading} />
                        <ImageIcon className="w-6 h-6 mx-auto text-muted-foreground mb-1" />
                        <p className="text-sm text-muted-foreground">{uploading ? "Uploading..." : "Upload screenshot"}</p>
                      </label>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Switch checked={formData.is_visible} onCheckedChange={(checked) => setFormData({ ...formData, is_visible: checked })} />
                  <Label>Visible</Label>
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={uploading}>{editingItem ? "Update" : "Add"}</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <Card><CardContent className="p-8 text-center text-muted-foreground">Loading...</CardContent></Card>
        ) : testimonials.length === 0 ? (
          <Card><CardContent className="p-8 text-center text-muted-foreground">No testimonials yet. Add your first testimonial!</CardContent></Card>
        ) : (
          <div className="grid gap-4">
            {testimonials.map((item) => (
              <Card key={item.id} className={!item.is_visible ? "opacity-60" : ""}>
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    {item.customer_photo_url && (
                      <img src={item.customer_photo_url} alt={item.customer_name} className="w-12 h-12 rounded-full object-cover flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{item.customer_name}</h3>
                        <div className="flex">
                          {[...Array(item.rating || 5)].map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-accent text-accent" />
                          ))}
                        </div>
                        {!item.is_visible && <EyeOff className="w-4 h-4 text-muted-foreground" />}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{item.review_text}</p>
                      {item.screenshot_url && (
                        <img src={item.screenshot_url} alt="Screenshot" className="mt-2 max-h-32 rounded border" />
                      )}
                    </div>
                    <div className="flex items-start gap-2 flex-shrink-0">
                      <Button size="sm" variant="outline" onClick={() => toggleVisible(item)}>
                        {item.is_visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => openEditDialog(item)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => handleDelete(item.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminTestimonials;