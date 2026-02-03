-- Remove the incorrect foreign key constraint on projects.user_id
ALTER TABLE public.projects DROP CONSTRAINT IF EXISTS projects_user_id_fkey;

-- The user_id column should not have a foreign key to auth.users since we can't query that table
-- RLS policies already handle access control properly