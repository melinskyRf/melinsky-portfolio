
-- Enable RLS (it should already be enabled, but ensure it)
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read settings
CREATE POLICY "Authenticated users can read app settings"
ON public.app_settings
FOR SELECT
TO authenticated
USING (true);

-- No INSERT/UPDATE/DELETE policies for regular users.
-- Only the service_role (used by edge functions) can modify settings, bypassing RLS.
