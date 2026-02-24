import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail, UserPlus, LogIn, User } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/hooks/use-toast";
import { BRAND } from "@/lib/constants";

// Extracted outside the component to prevent re-creation on every render
const PasswordInput = ({ 
  id, 
  value, 
  onChange, 
  placeholder = "••••••••",
  showPassword,
  onToggleShow,
}: { 
  id: string; 
  value: string; 
  onChange: (value: string) => void; 
  placeholder?: string;
  showPassword: boolean;
  onToggleShow: () => void;
}) => (
  <div className="relative mt-1">
    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
    <Input 
      id={id} 
      type={showPassword ? "text" : "password"} 
      value={value} 
      onChange={(e) => onChange(e.target.value)} 
      placeholder={placeholder} 
      required 
      className="pl-10 pr-10" 
    />
    <button 
      type="button" 
      onClick={onToggleShow} 
      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
    >
      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
    </button>
  </div>
);

const Login = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [signupData, setSignupData] = useState({ name: "", email: "", password: "", confirmPassword: "" });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginData.email,
        password: loginData.password,
      });

      if (error) throw error;

      // Check if user has admin role
      const { data: roleData, error: roleError } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", data.user.id)
        .eq("role", "admin")
        .maybeSingle();

      if (roleError || !roleData) {
        await supabase.auth.signOut();
        throw new Error("You don't have admin access. Please request access or wait for approval.");
      }

      toast({ title: "Welcome back!", description: "You've been logged in successfully." });
      navigate("/admin");
    } catch (error: any) {
      toast({ title: "Login failed", description: error.message, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!signupData.name.trim()) {
      toast({ title: "Error", description: "Please enter your name", variant: "destructive" });
      return;
    }

    if (signupData.password !== signupData.confirmPassword) {
      toast({ title: "Error", description: "Passwords do not match", variant: "destructive" });
      return;
    }

    if (signupData.password.length < 6) {
      toast({ title: "Error", description: "Password must be at least 6 characters", variant: "destructive" });
      return;
    }

    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: signupData.email,
        password: signupData.password,
        options: {
          emailRedirectTo: window.location.origin,
        },
      });

      if (error) throw error;

      if (data.user) {
        // Create a pending admin request
        const { error: pendingError } = await supabase
          .from("pending_admins")
          .insert({
            user_id: data.user.id,
            email: signupData.email,
            name: signupData.name,
            status: "pending",
          });

        if (pendingError) {
          console.error("Error creating pending admin request:", pendingError);
        }

        toast({ 
          title: "Account created!", 
          description: "Your admin access request has been submitted. An existing admin will review and approve your request." 
        });
        setSignupData({ name: "", email: "", password: "", confirmPassword: "" });
      }
    } catch (error: any) {
      toast({ title: "Signup failed", description: error.message, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const toggleShowPassword = () => setShowPassword(!showPassword);

  return (
    <div className="min-h-screen bg-secondary flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="font-display text-2xl">{BRAND.name}</CardTitle>
          <CardDescription>Admin Panel</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="login" className="flex items-center gap-2">
                <LogIn className="w-4 h-4" />
                Login
              </TabsTrigger>
              <TabsTrigger value="signup" className="flex items-center gap-2">
                <UserPlus className="w-4 h-4" />
                Request Access
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <Label htmlFor="login-email">Email</Label>
                  <div className="relative mt-1">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input 
                      id="login-email" 
                      type="email" 
                      value={loginData.email} 
                      onChange={(e) => setLoginData({ ...loginData, email: e.target.value })} 
                      placeholder="admin@example.com" 
                      required 
                      className="pl-10" 
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="login-password">Password</Label>
                  <PasswordInput 
                    id="login-password" 
                    value={loginData.password} 
                    onChange={(value) => setLoginData({ ...loginData, password: value })}
                    showPassword={showPassword}
                    onToggleShow={toggleShowPassword}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Signing in..." : "Sign In"}
                </Button>
              </form>
            </TabsContent>
            
            <TabsContent value="signup">
              <form onSubmit={handleSignup} className="space-y-4">
                <div>
                  <Label htmlFor="signup-name">Your Name</Label>
                  <div className="relative mt-1">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input 
                      id="signup-name" 
                      type="text" 
                      value={signupData.name} 
                      onChange={(e) => setSignupData({ ...signupData, name: e.target.value })} 
                      placeholder="Your full name" 
                      required 
                      className="pl-10" 
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="signup-email">Email</Label>
                  <div className="relative mt-1">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input 
                      id="signup-email" 
                      type="email" 
                      value={signupData.email} 
                      onChange={(e) => setSignupData({ ...signupData, email: e.target.value })} 
                      placeholder="your@email.com" 
                      required 
                      className="pl-10" 
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="signup-password">Password</Label>
                  <PasswordInput 
                    id="signup-password" 
                    value={signupData.password} 
                    onChange={(value) => setSignupData({ ...signupData, password: value })}
                    showPassword={showPassword}
                    onToggleShow={toggleShowPassword}
                  />
                </div>
                <div>
                  <Label htmlFor="signup-confirm">Confirm Password</Label>
                  <PasswordInput 
                    id="signup-confirm" 
                    value={signupData.confirmPassword} 
                    onChange={(value) => setSignupData({ ...signupData, confirmPassword: value })} 
                    placeholder="Confirm password"
                    showPassword={showPassword}
                    onToggleShow={toggleShowPassword}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Submitting..." : "Request Admin Access"}
                </Button>
                <p className="text-xs text-muted-foreground text-center">
                  Your request will be reviewed by an existing administrator.
                </p>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;
