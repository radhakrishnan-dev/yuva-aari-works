import { useState, useEffect } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { UserPlus, Check, X, Clock, Shield, Trash2, Circle } from "lucide-react";

interface Admin {
  id: string;
  user_id: string;
  email: string;
  name: string;
  created_at: string;
  last_seen: string | null;
}

interface PendingAdmin {
  id: string;
  user_id: string;
  email: string;
  name: string;
  status: string;
  requested_at: string;
}

const AdminManagement = () => {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [pendingAdmins, setPendingAdmins] = useState<PendingAdmin[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminPassword, setNewAdminPassword] = useState("");
  const [newAdminName, setNewAdminName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
    getCurrentUser();
  }, []);

  const getCurrentUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setCurrentUserId(user?.id || null);
    
    // Update current user's last_seen
    if (user?.id) {
      await supabase
        .from("admin_profiles")
        .update({ last_seen: new Date().toISOString() })
        .eq("user_id", user.id);
    }
  };

  const fetchData = async () => {
    setIsLoading(true);

    // Fetch all admin roles with user info
    const { data: rolesData, error: rolesError } = await supabase
      .from("user_roles")
      .select("*")
      .eq("role", "admin");

    if (rolesError) {
      console.error("Error fetching roles:", rolesError);
    }

    // For each admin, try to get their profile
    if (rolesData) {
      const adminsList: Admin[] = [];
      for (const role of rolesData) {
        const { data: profileData } = await supabase
          .from("admin_profiles")
          .select("name, last_seen")
          .eq("user_id", role.user_id)
          .maybeSingle();

        adminsList.push({
          id: role.id,
          user_id: role.user_id,
          email: "",
          name: profileData?.name || "Unknown",
          created_at: role.created_at,
          last_seen: profileData?.last_seen || null,
        });
      }
      setAdmins(adminsList);
    }

    // Fetch pending admin requests
    const { data: pendingData, error: pendingError } = await supabase
      .from("pending_admins")
      .select("*")
      .eq("status", "pending")
      .order("requested_at", { ascending: false });

    if (pendingError) {
      console.error("Error fetching pending admins:", pendingError);
    } else {
      setPendingAdmins(pendingData || []);
    }

    setIsLoading(false);
  };

  const handleApprove = async (pending: PendingAdmin) => {
    const { error: roleError } = await supabase
      .from("user_roles")
      .insert({ user_id: pending.user_id, role: "admin" });

    if (roleError) {
      toast({ title: "Error", description: roleError.message, variant: "destructive" });
      return;
    }

    await supabase
      .from("admin_profiles")
      .insert({ user_id: pending.user_id, name: pending.name });

    const { data: { user } } = await supabase.auth.getUser();
    await supabase
      .from("pending_admins")
      .update({ 
        status: "approved", 
        reviewed_at: new Date().toISOString(),
        reviewed_by: user?.id
      })
      .eq("id", pending.id);

    toast({ title: "Success", description: `${pending.name || pending.email} has been approved as admin` });
    fetchData();
  };

  const handleReject = async (pending: PendingAdmin) => {
    const { data: { user } } = await supabase.auth.getUser();
    
    const { error } = await supabase
      .from("pending_admins")
      .update({ 
        status: "rejected",
        reviewed_at: new Date().toISOString(),
        reviewed_by: user?.id
      })
      .eq("id", pending.id);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Rejected", description: `Admin request for ${pending.email} has been rejected` });
      fetchData();
    }
  };

  const handleRemoveAdmin = async (admin: Admin) => {
    // Remove from user_roles
    const { error: roleError } = await supabase
      .from("user_roles")
      .delete()
      .eq("id", admin.id);

    if (roleError) {
      toast({ title: "Error", description: roleError.message, variant: "destructive" });
      return;
    }

    // Remove admin profile
    await supabase
      .from("admin_profiles")
      .delete()
      .eq("user_id", admin.user_id);

    toast({ title: "Removed", description: `${admin.name} has been removed as admin` });
    fetchData();
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);

    const { data: signupData, error: signupError } = await supabase.auth.signUp({
      email: newAdminEmail,
      password: newAdminPassword,
      options: {
        emailRedirectTo: window.location.origin,
      },
    });

    if (signupError) {
      toast({ title: "Error", description: signupError.message, variant: "destructive" });
      setIsCreating(false);
      return;
    }

    if (signupData.user) {
      const { error: roleError } = await supabase
        .from("user_roles")
        .insert({ user_id: signupData.user.id, role: "admin" });

      if (roleError) {
        toast({ title: "Error", description: roleError.message, variant: "destructive" });
        setIsCreating(false);
        return;
      }

      await supabase
        .from("admin_profiles")
        .insert({ user_id: signupData.user.id, name: newAdminName });

      toast({ title: "Success", description: `Admin account created for ${newAdminEmail}` });
      setIsDialogOpen(false);
      setNewAdminEmail("");
      setNewAdminPassword("");
      setNewAdminName("");
      fetchData();
    }

    setIsCreating(false);
  };

  const getLastSeenText = (lastSeen: string | null) => {
    if (!lastSeen) return "Never";
    
    const now = new Date();
    const seen = new Date(lastSeen);
    const diffMs = now.getTime() - seen.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 5) return "Just now";
    if (diffMins < 60) return `${diffMins} mins ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    if (diffDays === 1) return "Yesterday";
    return `${diffDays} days ago`;
  };

  const isActive = (lastSeen: string | null) => {
    if (!lastSeen) return false;
    const now = new Date();
    const seen = new Date(lastSeen);
    const diffMs = now.getTime() - seen.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    return diffMins < 5; // Active if seen within 5 minutes
  };

  return (
    <AdminLayout title="Admin Management">
      <div className="space-y-6">
        {/* Pending Approvals */}
        {pendingAdmins.length > 0 && (
          <Card className="border-accent">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-accent" />
                Pending Approval Requests
                <Badge variant="secondary">{pendingAdmins.length}</Badge>
              </CardTitle>
              <CardDescription>Users requesting admin access</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Requested</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pendingAdmins.map((pending) => (
                    <TableRow key={pending.id}>
                      <TableCell className="font-medium">{pending.name || "-"}</TableCell>
                      <TableCell>{pending.email}</TableCell>
                      <TableCell>{new Date(pending.requested_at).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => handleApprove(pending)}>
                            <Check className="w-4 h-4 mr-1" /> Approve
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => handleReject(pending)}>
                            <X className="w-4 h-4 mr-1" /> Reject
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {/* Current Admins */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  Current Administrators
                </CardTitle>
                <CardDescription>Users with admin access</CardDescription>
              </div>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <UserPlus className="w-4 h-4 mr-2" />
                    Add New Admin
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Admin Account</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleCreateAdmin} className="space-y-4">
                    <div>
                      <Label htmlFor="adminName">Name</Label>
                      <Input
                        id="adminName"
                        value={newAdminName}
                        onChange={(e) => setNewAdminName(e.target.value)}
                        placeholder="Admin Name"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="adminEmail">Email</Label>
                      <Input
                        id="adminEmail"
                        type="email"
                        value={newAdminEmail}
                        onChange={(e) => setNewAdminEmail(e.target.value)}
                        placeholder="admin@example.com"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="adminPassword">Password</Label>
                      <Input
                        id="adminPassword"
                        type="password"
                        value={newAdminPassword}
                        onChange={(e) => setNewAdminPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                        minLength={6}
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={isCreating}>
                        {isCreating ? "Creating..." : "Create Admin"}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="py-8 text-center text-muted-foreground">Loading...</div>
            ) : admins.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground">No administrators found</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Status</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Last Seen</TableHead>
                    <TableHead>Added On</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {admins.map((admin) => (
                    <TableRow key={admin.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Circle 
                            className={`w-3 h-3 ${isActive(admin.last_seen) ? 'fill-green-500 text-green-500' : 'fill-muted text-muted-foreground'}`} 
                          />
                          <span className="text-xs text-muted-foreground">
                            {isActive(admin.last_seen) ? 'Online' : 'Offline'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">
                        {admin.name}
                        {admin.user_id === currentUserId && (
                          <Badge variant="outline" className="ml-2 text-xs">You</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {getLastSeenText(admin.last_seen)}
                      </TableCell>
                      <TableCell>{new Date(admin.created_at).toLocaleDateString()}</TableCell>
                      <TableCell>
                        {admin.user_id !== currentUserId ? (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button size="sm" variant="destructive">
                                <Trash2 className="w-4 h-4 mr-1" /> Remove
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Remove Admin Access</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to remove <strong>{admin.name}</strong> as an administrator? 
                                  They will no longer be able to access the admin panel.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction 
                                  onClick={() => handleRemoveAdmin(admin)}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Remove Admin
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        ) : (
                          <span className="text-xs text-muted-foreground">-</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminManagement;