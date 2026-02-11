import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface Announcement {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'new_project';
  active: boolean;
  scheduled_at: string | null;
  expires_at: string | null;
  sent_push: boolean;
  created_at: string;
  updated_at: string;
}

export function useAnnouncements() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchAnnouncements = async () => {
    try {
      const { data, error } = await supabase
        .from('announcements')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAnnouncements((data as unknown as Announcement[]) ?? []);
    } catch (error) {
      console.error('Error fetching announcements:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const createAnnouncement = async (announcement: Omit<Announcement, 'id' | 'user_id' | 'created_at' | 'updated_at' | 'sent_push'>) => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;

    const { error } = await supabase
      .from('announcements')
      .insert({ ...announcement, user_id: userData.user.id } as any);

    if (error) {
      toast({ title: 'Erro ao criar aviso', description: error.message, variant: 'destructive' });
      return;
    }
    toast({ title: 'Aviso criado com sucesso!' });
    fetchAnnouncements();
  };

  const updateAnnouncement = async (id: string, updates: Partial<Announcement>) => {
    const { error } = await supabase
      .from('announcements')
      .update(updates as any)
      .eq('id', id);

    if (error) {
      toast({ title: 'Erro ao atualizar aviso', description: error.message, variant: 'destructive' });
      return;
    }
    toast({ title: 'Aviso atualizado!' });
    fetchAnnouncements();
  };

  const deleteAnnouncement = async (id: string) => {
    const { error } = await supabase
      .from('announcements')
      .delete()
      .eq('id', id);

    if (error) {
      toast({ title: 'Erro ao excluir aviso', description: error.message, variant: 'destructive' });
      return;
    }
    toast({ title: 'Aviso excluído!' });
    fetchAnnouncements();
  };

  const toggleActive = async (id: string, active: boolean) => {
    await updateAnnouncement(id, { active });
  };

  const sendPushNotification = async (id: string, title: string, message: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('push-notifications/send', {
        method: 'POST',
        body: { title, message, announcementId: id },
      });

      if (error) throw error;

      toast({
        title: 'Push enviado!',
        description: `Enviado para ${data?.sent || 0} de ${data?.total || 0} inscritos`,
      });
      fetchAnnouncements();
    } catch (error) {
      toast({ title: 'Erro ao enviar push', description: String(error), variant: 'destructive' });
    }
  };

  return {
    announcements,
    loading,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
    toggleActive,
    sendPushNotification,
    refetch: fetchAnnouncements,
  };
}
