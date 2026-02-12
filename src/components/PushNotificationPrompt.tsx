import { memo, useState, useEffect, useCallback } from 'react';
import { Bell, BellOff, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';

const PushNotificationPrompt = memo(() => {
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>('default');
  const [dismissed, setDismissed] = useState(false);
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) {
      setPermission('unsupported');
      return;
    }
    setPermission(Notification.permission);
    
    const wasDismissed = localStorage.getItem('push_prompt_dismissed');
    if (wasDismissed) setDismissed(true);
  }, []);

  const subscribe = useCallback(async () => {
    setSubscribing(true);
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      
      if (result !== 'granted') {
        setSubscribing(false);
        return;
      }

      // Get VAPID public key from edge function
      const { data: { publicKey } } = await supabase.functions.invoke('push-notifications/vapid-key', {
        method: 'GET',
      });

      if (!publicKey) throw new Error('Failed to get VAPID key');

      // Convert base64url to Uint8Array
      const base64 = publicKey.replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
      const raw = atob(padded);
      const applicationServerKey = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) applicationServerKey[i] = raw.charCodeAt(i);

      // Subscribe to push
      const registration = await navigator.serviceWorker.ready;
      const subscription = await (registration as any).pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey,
      });

      // Send subscription to backend
      await supabase.functions.invoke('push-notifications/subscribe', {
        method: 'POST',
        body: { subscription: subscription.toJSON() },
      });

      setDismissed(true);
      localStorage.setItem('push_prompt_dismissed', 'true');
    } catch (error) {
      console.error('Push subscription error:', error);
    } finally {
      setSubscribing(false);
    }
  }, []);

  const dismiss = useCallback(() => {
    setDismissed(true);
    localStorage.setItem('push_prompt_dismissed', 'true');
  }, []);

  // Don't show if unsupported, already granted, denied, or dismissed
  if (permission === 'unsupported' || permission === 'granted' || permission === 'denied' || dismissed) {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-80 z-50 animate-in slide-in-from-bottom-4 duration-500">
      <div className="bg-card border border-border rounded-xl p-4 shadow-xl backdrop-blur-md">
        <button
          onClick={dismiss}
          className="absolute top-2 right-2 text-muted-foreground hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-primary/10 flex-shrink-0">
            <Bell className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1">
            <p className="font-medium text-sm">Ativar notificações?</p>
            <p className="text-xs text-muted-foreground mt-1">
              Receba avisos sobre novos projetos e atualizações.
            </p>
            <div className="flex gap-2 mt-3">
              <Button size="sm" onClick={subscribe} disabled={subscribing} className="text-xs">
                {subscribing ? 'Ativando...' : 'Ativar'}
              </Button>
              <Button size="sm" variant="ghost" onClick={dismiss} className="text-xs">
                Agora não
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

PushNotificationPrompt.displayName = 'PushNotificationPrompt';

export default PushNotificationPrompt;
