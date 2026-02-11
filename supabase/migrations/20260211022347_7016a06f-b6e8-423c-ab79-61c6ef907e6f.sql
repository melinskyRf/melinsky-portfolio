
-- Add scheduling and push columns to announcements
ALTER TABLE public.announcements ADD COLUMN scheduled_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE public.announcements ADD COLUMN expires_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE public.announcements ADD COLUMN sent_push BOOLEAN NOT NULL DEFAULT false;

-- Update SELECT policy to support scheduling + admin can see all
DROP POLICY "Anyone can view active announcements" ON public.announcements;
CREATE POLICY "View announcements" ON public.announcements
FOR SELECT USING (
  (active = true AND (scheduled_at IS NULL OR scheduled_at <= now()) AND (expires_at IS NULL OR expires_at > now()))
  OR (auth.uid() IS NOT NULL)
);

-- App settings table for VAPID keys (only service role can access)
CREATE TABLE public.app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;
-- No permissive policies = only service role can access

-- Push subscriptions table
CREATE TABLE public.push_subscriptions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;
-- Anyone can subscribe (insert), only service role reads
CREATE POLICY "Anyone can subscribe to push" ON public.push_subscriptions
FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can unsubscribe" ON public.push_subscriptions
FOR DELETE USING (true);
