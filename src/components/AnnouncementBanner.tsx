import { memo, useEffect, useState } from 'react';
import { X, Info, CheckCircle, AlertTriangle, Rocket } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface Announcement {
  id: string;
  title: string;
  message: string;
  type: string;
  created_at: string;
}

const typeStyles: Record<string, { bg: string; border: string; icon: typeof Info; text: string }> = {
  info: { bg: 'bg-blue-500/10', border: 'border-blue-500/30', icon: Info, text: 'text-blue-400' },
  success: { bg: 'bg-green-500/10', border: 'border-green-500/30', icon: CheckCircle, text: 'text-green-400' },
  warning: { bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', icon: AlertTriangle, text: 'text-yellow-400' },
  new_project: { bg: 'bg-primary/10', border: 'border-primary/30', icon: Rocket, text: 'text-primary' },
};

const AnnouncementBanner = memo(() => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  useEffect(() => {
    const stored = localStorage.getItem('dismissed_announcements');
    if (stored) {
      try { setDismissed(new Set(JSON.parse(stored))); } catch {}
    }

    supabase
      .from('announcements')
      .select('id, title, message, type, created_at')
      .eq('active', true)
      .order('created_at', { ascending: false })
      .limit(3)
      .then(({ data }) => {
        if (data) setAnnouncements(data as Announcement[]);
      });
  }, []);

  const dismiss = (id: string) => {
    const next = new Set(dismissed);
    next.add(id);
    setDismissed(next);
    localStorage.setItem('dismissed_announcements', JSON.stringify([...next]));
  };

  const visible = announcements.filter((a) => !dismissed.has(a.id));
  if (visible.length === 0) return null;

  return (
    <div className="fixed top-16 left-0 right-0 z-40 flex flex-col items-center gap-2 px-4 pt-2 pointer-events-none">
      {visible.map((a) => {
        const style = typeStyles[a.type] || typeStyles.info;
        const Icon = style.icon;
        return (
          <div
            key={a.id}
            className={`pointer-events-auto w-full max-w-2xl ${style.bg} ${style.border} border rounded-lg px-4 py-3 flex items-start gap-3 shadow-lg backdrop-blur-md animate-in slide-in-from-top-2 duration-300`}
          >
            <Icon className={`h-5 w-5 ${style.text} flex-shrink-0 mt-0.5`} />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm">{a.title}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{a.message}</p>
            </div>
            <button onClick={() => dismiss(a.id)} className="text-muted-foreground hover:text-foreground flex-shrink-0">
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
});

AnnouncementBanner.displayName = 'AnnouncementBanner';

export default AnnouncementBanner;
