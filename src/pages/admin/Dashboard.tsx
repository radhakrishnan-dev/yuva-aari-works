import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { MessageSquare, Layers, TrendingUp, ArrowRight } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";

const Dashboard = () => {
  const [stats, setStats] = useState({ totalEnquiries: 0, totalServices: 0, recentEnquiries: [] as any[] });

  useEffect(() => {
    const fetchStats = async () => {
      const [enquiriesRes, servicesRes, recentRes] = await Promise.all([
        supabase.from("enquiries").select("id", { count: "exact", head: true }),
        supabase.from("services").select("id", { count: "exact", head: true }),
        supabase.from("enquiries").select("*").order("created_at", { ascending: false }).limit(5),
      ]);

      setStats({
        totalEnquiries: enquiriesRes.count || 0,
        totalServices: servicesRes.count || 0,
        recentEnquiries: recentRes.data || [],
      });
    };

    fetchStats();
  }, []);

  return (
    <AdminLayout title="Dashboard">
      {/* Stats Grid */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Enquiries</CardTitle>
            <MessageSquare className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalEnquiries}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Services</CardTitle>
            <Layers className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalServices}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">This Month</CardTitle>
            <TrendingUp className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">Active</div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Enquiries */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Enquiries</CardTitle>
          <Link to="/admin/enquiries" className="text-sm text-primary hover:underline flex items-center gap-1">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </CardHeader>
        <CardContent>
          {stats.recentEnquiries.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No enquiries yet</p>
          ) : (
            <div className="space-y-4">
              {stats.recentEnquiries.map((enquiry) => (
                <div key={enquiry.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                  <div>
                    <p className="font-medium">{enquiry.service_name}</p>
                    <p className="text-sm text-muted-foreground">{enquiry.customer_name || "Anonymous"}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">₹{enquiry.service_price?.toLocaleString("en-IN") || "-"}</p>
                    <p className="text-xs text-muted-foreground">{new Date(enquiry.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </AdminLayout>
  );
};

export default Dashboard;
