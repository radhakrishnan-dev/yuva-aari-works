-- Add new service categories to the enum
ALTER TYPE service_category ADD VALUE IF NOT EXISTS 'womens';
ALTER TYPE service_category ADD VALUE IF NOT EXISTS 'mens';
ALTER TYPE service_category ADD VALUE IF NOT EXISTS 'other';

-- Create admin_profiles table for admin name management
CREATE TABLE IF NOT EXISTS public.admin_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  name TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on admin_profiles
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;

-- Admins can view all admin profiles
CREATE POLICY "Admins can view admin profiles"
  ON public.admin_profiles FOR SELECT
  USING (has_role(auth.uid(), 'admin'));

-- Admins can update their own profile
CREATE POLICY "Admins can update own profile"
  ON public.admin_profiles FOR UPDATE
  USING (user_id = auth.uid() AND has_role(auth.uid(), 'admin'));

-- Admins can insert their own profile
CREATE POLICY "Admins can insert own profile"
  ON public.admin_profiles FOR INSERT
  WITH CHECK (user_id = auth.uid() AND has_role(auth.uid(), 'admin'));

-- Create pending_admins table for approval workflow
CREATE TABLE IF NOT EXISTS public.pending_admins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  email TEXT NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  requested_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  reviewed_by UUID REFERENCES auth.users(id)
);

-- Enable RLS on pending_admins
ALTER TABLE public.pending_admins ENABLE ROW LEVEL SECURITY;

-- Admins can view all pending admins
CREATE POLICY "Admins can view pending admins"
  ON public.pending_admins FOR SELECT
  USING (has_role(auth.uid(), 'admin'));

-- Admins can update pending admins (approve/reject)
CREATE POLICY "Admins can update pending admins"
  ON public.pending_admins FOR UPDATE
  USING (has_role(auth.uid(), 'admin'));

-- Admins can delete pending admins
CREATE POLICY "Admins can delete pending admins"
  ON public.pending_admins FOR DELETE
  USING (has_role(auth.uid(), 'admin'));

-- Anyone can insert (request admin access)
CREATE POLICY "Anyone can request admin access"
  ON public.pending_admins FOR INSERT
  WITH CHECK (true);

-- Add trigger for updated_at on admin_profiles
CREATE TRIGGER update_admin_profiles_updated_at
  BEFORE UPDATE ON public.admin_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();