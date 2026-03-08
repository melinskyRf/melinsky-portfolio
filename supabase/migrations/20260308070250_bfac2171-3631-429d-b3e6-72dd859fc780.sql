-- Allow public/anon to read profiles (for displaying avatar on homepage)
CREATE POLICY "Public can read profiles"
ON public.profiles FOR SELECT TO anon
USING (true);