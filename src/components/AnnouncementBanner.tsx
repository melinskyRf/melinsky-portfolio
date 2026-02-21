import { memo, useEffect, useState } from 'react';
import { X, Info, CheckCircle, AlertTriangle, Rocket, Bell } from 'lucide-react';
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
  const [showHistory, setShowHistory] = useState(false);
  const [expanded, setExpanded] = useState(false);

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
      .limit(20)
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
  const hasAnnouncements = announcements.length > 0;
  const unreadCount = visible.length;

  return (
    <>
      {/* Small side toast for active announcements */}
      {visible.length > 0 && !showHistory && expanded && (
        <div className="fixed top-20 right-4 z-40 flex flex-col gap-2 w-72 animate-in slide-in-from-right-4 duration-300">
          {visible.slice(0, 3).map((a) => {
            const style = typeStyles[a.type] || typeStyles.info;
            const Icon = style.icon;
            return (
              <div
                key={a.id}
                className={`${style.bg} ${style.border} border rounded-lg px-3 py-2 flex items-start gap-2 shadow-md backdrop-blur-md text-sm`}
              >
                <Icon className={`h-4 w-4 ${style.text} flex-shrink-0 mt-0.5`} />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-xs leading-tight">{a.title}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">{a.message}</p>
                </div>
                <button onClick={() => dismiss(a.id)} className="text-muted-foreground hover:text-foreground flex-shrink-0">
                  <X className="h-3 w-3" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Bell icon - fixed bottom right */}
      {hasAnnouncements && (
        <button
          onClick={() => {
            if (visible.length > 0 && !showHistory) {
              setExpanded(!expanded);
            } else {
              setShowHistory(!showHistory);
            }
          }}
          className={`fixed bottom-20 right-4 z-50 bg-primary text-primary-foreground rounded-full p-2.5 shadow-lg hover:scale-105 active:scale-95 transition-transform ${unreadCount > 0 ? 'animate-bell-ring' : ''}`}
          aria-label="Ver avisos"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </button>
      )}

      {/* History panel */}
      {showHistory && (
        <>
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" onClick={() => setShowHistory(false)} />
          <div className="fixed bottom-0 right-0 z-50 w-full max-w-sm h-[60vh] md:bottom-4 md:right-4 md:rounded-xl rounded-t-xl bg-background border border-border shadow-2xl flex flex-col animate-in slide-in-from-bottom-4 duration-300">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <Bell className="h-4 w-4 text-primary" /> Avisos
              </h3>
              <button onClick={() => setShowHistory(false)} className="text-muted-foreground hover:text-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {announcements.length === 0 ? (
                <p className="text-center text-muted-foreground text-sm py-8">Nenhum aviso ainda.</p>
              ) : (
                announcements.map((a) => {
                  const style = typeStyles[a.type] || typeStyles.info;
                  const Icon = style.icon;
                  const isNew = !dismissed.has(a.id);
                  return (
                    <div
                      key={a.id}
                      className={`${style.bg} ${style.border} border rounded-lg px-3 py-2 flex items-start gap-2 ${isNew ? 'ring-1 ring-primary/30' : 'opacity-70'}`}
                    >
                      <Icon className={`h-4 w-4 ${style.text} flex-shrink-0 mt-0.5`} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-xs">{a.title}</p>
                          {isNew && <span className="text-[9px] bg-primary/20 text-primary px-1 py-0.5 rounded-full font-medium">Novo</span>}
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-0.5">{a.message}</p>
                        <p className="text-[10px] text-muted-foreground mt-1">
                          {new Date(a.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
});

AnnouncementBanner.displayName = 'AnnouncementBanner';

export default AnnouncementBanner;
