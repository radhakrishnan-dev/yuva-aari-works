-- Add last_seen column to admin_profiles for tracking activity
ALTER TABLE public.admin_profiles 
ADD COLUMN IF NOT EXISTS last_seen timestamp with time zone DEFAULT now();

-- Create index for efficient queries
CREATE INDEX IF NOT EXISTS idx_admin_profiles_last_seen ON public.admin_profiles(last_seen DESC);