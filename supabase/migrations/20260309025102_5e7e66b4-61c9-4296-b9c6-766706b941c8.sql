
-- Add recent_until column to projects
ALTER TABLE public.projects ADD COLUMN recent_until timestamptz DEFAULT NULL;

-- Recreate public_projects view to include recent_until
DROP VIEW IF EXISTS public.public_projects;
CREATE VIEW public.public_projects
WITH (security_invoker=on) AS
  SELECT id, title, description, image_url, project_url, technologies, category, featured, status, created_at, updated_at, recent_until
  FROM public.projects
  WHERE status = 'published';
