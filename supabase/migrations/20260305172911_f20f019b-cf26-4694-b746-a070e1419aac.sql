-- Fix: Announcements should only be manageable by admins
DROP POLICY IF EXISTS "Authenticated users can create announcements" ON public.announcements;
DROP POLICY IF EXISTS "Authenticated users can update own announcements" ON public.announcements;
DROP POLICY IF EXISTS "Authenticated users can delete own announcements" ON public.announcements;

CREATE POLICY "Only admins can create announcements"
ON public.announcements FOR INSERT TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Only admins can update announcements"
ON public.announcements FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Only admins can delete announcements"
ON public.announcements FOR DELETE TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Fix: Remove open DELETE policy on push_subscriptions (service role handles deletion in edge function)
DROP POLICY IF EXISTS "Anyone can unsubscribe" ON public.push_subscriptions;
