
-- Create secure public view exposing only non-sensitive profile fields
CREATE VIEW public.public_profiles
WITH (security_invoker=on) AS
  SELECT id, full_name, avatar_url
  FROM public.profiles;

-- Remove the overly permissive public read policy
DROP POLICY IF EXISTS "Public can read profiles" ON public.profiles;

-- Deny direct anon SELECT on profiles base table (authenticated users keep their own policy)
CREATE POLICY "No public access to profiles"
ON public.profiles FOR SELECT TO anon
USING (false);
