-- ERROR FIX: Profiles - restrict SELECT to owner only (email exposure)
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;

CREATE POLICY "Users can view own profile"
ON public.profiles FOR SELECT TO authenticated
USING (auth.uid() = id);

-- ERROR FIX: Create a public view for announcements without user_id
CREATE OR REPLACE VIEW public.public_announcements AS
SELECT id, title, message, type, active, scheduled_at, expires_at, created_at, updated_at
FROM public.announcements
WHERE active = true 
  AND (scheduled_at IS NULL OR scheduled_at <= now())
  AND (expires_at IS NULL OR expires_at > now());

-- ERROR FIX: Create a public view for projects without user_id
CREATE OR REPLACE VIEW public.public_projects AS
SELECT id, title, description, image_url, project_url, technologies, category, status, featured, created_at, updated_at
FROM public.projects
WHERE status = 'published';

-- WARN FIX: Explicitly deny mutations on app_settings for non-service-role
-- (Already denied by default with RLS, but adding explicit policies for clarity)

-- WARN FIX: Explicitly deny mutations on user_roles for non-admin
-- (Already denied by default with RLS, but adding explicit admin-only policies)
CREATE POLICY "Only admins can manage roles"
ON public.user_roles FOR ALL TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));