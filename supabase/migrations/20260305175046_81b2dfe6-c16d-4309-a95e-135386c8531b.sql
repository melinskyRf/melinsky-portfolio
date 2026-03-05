-- Fix security definer views - recreate with SECURITY INVOKER
ALTER VIEW public.public_announcements SET (security_invoker = on);
ALTER VIEW public.public_projects SET (security_invoker = on);