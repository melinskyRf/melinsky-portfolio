-- Fix: Announcements SELECT - only admins see all fields, public uses the view
DROP POLICY IF EXISTS "View announcements" ON public.announcements;

-- Admins can see all announcements (for admin panel)
CREATE POLICY "Admins can view all announcements"
ON public.announcements FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Grant anon and authenticated access to the public views
GRANT SELECT ON public.public_announcements TO anon, authenticated;
GRANT SELECT ON public.public_projects TO anon, authenticated;

-- Push subscriptions: ensure no public SELECT (only service_role reads them)
-- Already has no SELECT policy, which is correct