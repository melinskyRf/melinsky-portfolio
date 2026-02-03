-- Tighten the public INSERT policy to avoid an always-true WITH CHECK
DROP POLICY IF EXISTS "Anyone can submit contact messages" ON public.contact_messages;

CREATE POLICY "Anyone can submit contact messages"
ON public.contact_messages
FOR INSERT
WITH CHECK (
  length(name) between 1 and 100
  AND length(email) between 3 and 255
  AND position('@' in email) > 1
  AND length(subject) between 1 and 200
  AND length(message) between 1 and 2000
);