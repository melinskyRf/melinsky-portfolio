-- Fix: push_subscriptions INSERT should validate input, not allow anything
DROP POLICY IF EXISTS "Anyone can subscribe to push" ON public.push_subscriptions;

CREATE POLICY "Anyone can subscribe to push with validation"
ON public.push_subscriptions FOR INSERT
WITH CHECK (
  endpoint IS NOT NULL 
  AND length(endpoint) > 10 
  AND endpoint LIKE 'https://%'
  AND p256dh IS NOT NULL 
  AND length(p256dh) > 10
  AND auth IS NOT NULL 
  AND length(auth) > 10
);