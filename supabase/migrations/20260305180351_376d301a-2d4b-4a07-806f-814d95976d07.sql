
-- Allow public (anon) SELECT on announcements for the public_announcements view
-- Only active, non-expired, and scheduled announcements are visible via the view filter
CREATE POLICY "Public can read active announcements"
ON public.announcements FOR SELECT TO anon
USING (
  active = true 
  AND (scheduled_at IS NULL OR scheduled_at <= now())
  AND (expires_at IS NULL OR expires_at > now())
);
