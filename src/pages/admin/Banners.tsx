import { useState, useEffect } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Image as ImageIcon, GripVertical } from "lucide-react";
import type { Database } from "@/integrations/supabase/types";

type Banner = Database["public"]["Tables"]["banners"]["Row"];

const AdminBanners = () => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    subtitle: "",
    image_url: "",
    is_active: true,
  });

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    const { data, error } = await supabase
      .from("banners")
      .select("*")
      .order("display_order", { ascending: true });
    
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      setBanners(data || []);
    }
    setIsLoading(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const fileExt = file.name.split(".").pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `banners/${fileName}`;

    const { error: uploadError } = await supabase.storage.from("yuva-images").upload(filePath, file);

    if (uploadError) {
      toast({ title: "Upload failed", description: uploadError.message, variant: "destructive" });
      setUploading(false);
      return;
    }

    const { data: { publicUrl } } = supabase.storage.from("yuva-images").getPublicUrl(filePath);
    setFormData(prev => ({ ...prev, image_url: publicUrl }));
    setUploading(false);
  };

  const resetForm = () => {
    setFormData({ title: "", subtitle: "", image_url: "", is_active: true });
    setEditingBanner(null);
  };

  const openEditDialog = (banner: Banner) => {
    setEditingBanner(banner);
    setFormData({
      title: banner.title || "",
      subtitle: banner.subtitle || "",
      image_url: banner.image_url,
      is_active: banner.is_active || true,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.image_url) {
      toast({ title: "Error", description: "Please upload a banner image", variant: "destructive" });
      return;
    }

    const bannerData = {
      title: formData.title,
      subtitle: formData.subtitle,
      image_url: formData.image_url,
      is_active: formData.is_active,
    };

    if (editingBanner) {
      const { error } = await supabase.from("banners").update(bannerData).eq("id", editingBanner.id);
      if (error) {
        toast({ title: "Error", description: error.message, variant: "destructive" });
      } else {
        toast({ title: "Success", description: "Banner updated successfully" });
        setIsDialogOpen(false);
        resetForm();
        fetchBanners();
      }
    } else {
      const { error } = await supabase.from("banners").insert({ ...bannerData, display_order: banners.length });
      if (error) {
        toast({ title: "Error", description: error.message, variant: "destructive" });
      } else {
        toast({ title: "Success", description: "Banner created successfully" });
        setIsDialogOpen(false);
        resetForm();
        fetchBanners();
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this banner?")) return;
    const { error } = await supabase.from("banners").delete().eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Success", description: "Banner deleted successfully" });
      fetchBanners();
    }
  };

  const toggleActive = async (banner: Banner) => {
    const { error } = await supabase.from("banners").update({ is_active: !banner.is_active }).eq("id", banner.id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      fetchBanners();
    }
  };

  return (
    <AdminLayout title="Manage Banners">
      <div className="space-y-6">
        <div className="flex justify-end">
          <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button><Plus className="w-4 h-4 mr-2" /> Add Banner</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>{editingBanner ? "Edit Banner" : "Add New Banner"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="title">Title (Optional)</Label>
                  <Input id="title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="Banner headline" />
                </div>
                <div>
                  <Label htmlFor="subtitle">Subtitle (Optional)</Label>
                  <Input id="subtitle" value={formData.subtitle} onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })} placeholder="Banner subtext" />
                </div>
                <div>
                  <Label>Banner Image</Label>
                  <div className="mt-2">
                    {formData.image_url ? (
                      <div className="relative">
                        <img src={formData.image_url} alt="Banner preview" className="w-full h-40 object-cover rounded-lg" />
                        <Button type="button" size="sm" variant="destructive" className="absolute top-2 right-2" onClick={() => setFormData({ ...formData, image_url: "" })}>
                          Remove
                        </Button>
                      </div>
                    ) : (
                      <label className="block border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors">
                        <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploading} />
                        <ImageIcon className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                        <p className="text-sm text-muted-foreground">{uploading ? "Uploading..." : "Click to upload banner image"}</p>
                      </label>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Switch checked={formData.is_active} onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })} />
                  <Label>Active</Label>
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={uploading}>{editingBanner ? "Update" : "Create"}</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <Card><CardContent className="p-8 text-center text-muted-foreground">Loading...</CardContent></Card>
        ) : banners.length === 0 ? (
          <Card><CardContent className="p-8 text-center text-muted-foreground">No banners yet. Add your first banner!</CardContent></Card>
        ) : (
          <div className="grid gap-4">
            {banners.map((banner) => (
              <Card key={banner.id} className="overflow-hidden">
                <div className="flex items-stretch">
                  <div className="w-48 h-32 flex-shrink-0">
                    <img src={banner.image_url} alt={banner.title || "Banner"} className="w-full h-full object-cover" />
                  </div>
                  <CardContent className="flex-1 p-4 flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">{banner.title || "(No title)"}</h3>
                      <p className="text-sm text-muted-foreground">{banner.subtitle || "(No subtitle)"}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <Switch checked={banner.is_active || false} onCheckedChange={() => toggleActive(banner)} />
                      <Button size="sm" variant="outline" onClick={() => openEditDialog(banner)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => handleDelete(banner.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminBanners;