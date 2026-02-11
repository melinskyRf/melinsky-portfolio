import { useState } from 'react';
import { Plus, Trash2, Edit2, Eye, EyeOff, Megaphone, Rocket, Info, AlertTriangle, CheckCircle, Bell, Send, Clock, History } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAnnouncements, type Announcement } from '@/hooks/useAnnouncements';

const typeConfig = {
  info: { label: 'Informação', icon: Info, color: 'text-blue-400', bg: 'bg-blue-500/10' },
  success: { label: 'Sucesso', icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-500/10' },
  warning: { label: 'Atenção', icon: AlertTriangle, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
  new_project: { label: 'Novo Projeto', icon: Rocket, color: 'text-primary', bg: 'bg-primary/10' },
};

const AnnouncementCard = ({
  a,
  onToggle,
  onEdit,
  onDelete,
  onSendPush,
}: {
  a: Announcement;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onSendPush: () => void;
}) => {
  const config = typeConfig[a.type] || typeConfig.info;
  const Icon = config.icon;
  const isScheduled = a.scheduled_at && new Date(a.scheduled_at) > new Date();
  const isExpired = a.expires_at && new Date(a.expires_at) < new Date();

  return (
    <Card className={`portfolio-card ${!a.active || isExpired ? 'opacity-50' : ''}`}>
      <CardContent className="py-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div className={`p-2 rounded-lg ${config.bg} flex-shrink-0`}>
              <Icon className={`h-5 w-5 ${config.color}`} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <h3 className="font-semibold truncate">{a.title}</h3>
                <Badge variant={a.active && !isExpired ? 'default' : 'secondary'}>
                  {isExpired ? 'Expirado' : a.active ? 'Ativo' : 'Inativo'}
                </Badge>
                <Badge variant="outline">{config.label}</Badge>
                {a.sent_push && (
                  <Badge variant="outline" className="border-green-500/30 text-green-400">
                    <Bell className="w-3 h-3 mr-1" /> Push enviado
                  </Badge>
                )}
                {isScheduled && (
                  <Badge variant="outline" className="border-yellow-500/30 text-yellow-400">
                    <Clock className="w-3 h-3 mr-1" /> Agendado
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground line-clamp-2">{a.message}</p>
              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mt-2">
                <span>Criado: {new Date(a.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                {a.scheduled_at && (
                  <span>Agendado: {new Date(a.scheduled_at).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                )}
                {a.expires_at && (
                  <span>Expira: {new Date(a.expires_at).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            {!a.sent_push && a.active && (
              <Button size="icon" variant="ghost" title="Enviar push" onClick={onSendPush}>
                <Send className="h-4 w-4 text-primary" />
              </Button>
            )}
            <Button size="icon" variant="ghost" onClick={onToggle}>
              {a.active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </Button>
            <Button size="icon" variant="ghost" onClick={onEdit}>
              <Edit2 className="h-4 w-4" />
            </Button>
            <Button size="icon" variant="ghost" className="text-destructive" onClick={onDelete}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const Announcements = () => {
  const { announcements, loading, createAnnouncement, updateAnnouncement, deleteAnnouncement, toggleActive, sendPushNotification } = useAnnouncements();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: '',
    message: '',
    type: 'info' as Announcement['type'],
    active: true,
    scheduled_at: '' as string,
    expires_at: '' as string,
  });

  const resetForm = () => {
    setForm({ title: '', message: '', type: 'info', active: true, scheduled_at: '', expires_at: '' });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async () => {
    if (!form.title || !form.message) return;
    const payload = {
      ...form,
      scheduled_at: form.scheduled_at ? new Date(form.scheduled_at).toISOString() : null,
      expires_at: form.expires_at ? new Date(form.expires_at).toISOString() : null,
    };
    if (editingId) {
      await updateAnnouncement(editingId, payload);
    } else {
      await createAnnouncement(payload);
    }
    resetForm();
  };

  const startEdit = (a: Announcement) => {
    setForm({
      title: a.title,
      message: a.message,
      type: a.type,
      active: a.active,
      scheduled_at: a.scheduled_at ? new Date(a.scheduled_at).toISOString().slice(0, 16) : '',
      expires_at: a.expires_at ? new Date(a.expires_at).toISOString().slice(0, 16) : '',
    });
    setEditingId(a.id);
    setShowForm(true);
  };

  const now = new Date();
  const activeAnnouncements = announcements.filter(
    (a) => a.active && (!a.expires_at || new Date(a.expires_at) > now)
  );
  const historyAnnouncements = announcements.filter(
    (a) => !a.active || (a.expires_at && new Date(a.expires_at) <= now)
  );

  const renderList = (list: Announcement[]) =>
    list.length === 0 ? (
      <Card className="portfolio-card">
        <CardContent className="py-12 text-center text-muted-foreground">
          <Megaphone className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p>Nenhum aviso encontrado.</p>
        </CardContent>
      </Card>
    ) : (
      <div className="space-y-3">
        {list.map((a) => (
          <AnnouncementCard
            key={a.id}
            a={a}
            onToggle={() => toggleActive(a.id, !a.active)}
            onEdit={() => startEdit(a)}
            onDelete={() => deleteAnnouncement(a.id)}
            onSendPush={() => sendPushNotification(a.id, a.title, a.message)}
          />
        ))}
      </div>
    );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Megaphone className="h-7 w-7" /> Avisos
          </h1>
          <p className="text-muted-foreground mt-1">Gerencie avisos e notificações push para visitantes</p>
        </div>
        <Button onClick={() => { resetForm(); setShowForm(!showForm); }}>
          <Plus className="h-4 w-4 mr-2" /> Novo Aviso
        </Button>
      </div>

      {showForm && (
        <Card className="portfolio-card border-primary/30">
          <CardHeader>
            <CardTitle>{editingId ? 'Editar Aviso' : 'Criar Novo Aviso'}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input placeholder="Título do aviso" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <Textarea placeholder="Mensagem do aviso" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={3} />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">Tipo</label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v as Announcement['type'] })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="info">ℹ️ Informação</SelectItem>
                    <SelectItem value="success">✅ Sucesso</SelectItem>
                    <SelectItem value="warning">⚠️ Atenção</SelectItem>
                    <SelectItem value="new_project">🚀 Novo Projeto</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">Agendar para</label>
                <Input
                  type="datetime-local"
                  value={form.scheduled_at}
                  onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">Expirar em</label>
                <Input
                  type="datetime-local"
                  value={form.expires_at}
                  onChange={(e) => setForm({ ...form, expires_at: e.target.value })}
                />
              </div>
              <div className="flex items-end">
                <div className="flex items-center gap-2 pb-2">
                  <Switch checked={form.active} onCheckedChange={(v) => setForm({ ...form, active: v })} />
                  <span className="text-sm">{form.active ? 'Ativo' : 'Inativo'}</span>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSubmit}>{editingId ? 'Salvar' : 'Criar'}</Button>
              <Button variant="outline" onClick={resetForm}>Cancelar</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 w-full" />)}
        </div>
      ) : (
        <Tabs defaultValue="active">
          <TabsList>
            <TabsTrigger value="active" className="flex items-center gap-1">
              <Megaphone className="h-4 w-4" /> Ativos ({activeAnnouncements.length})
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-1">
              <History className="h-4 w-4" /> Histórico ({historyAnnouncements.length})
            </TabsTrigger>
            <TabsTrigger value="all" className="flex items-center gap-1">
              Todos ({announcements.length})
            </TabsTrigger>
          </TabsList>
          <TabsContent value="active" className="mt-4">{renderList(activeAnnouncements)}</TabsContent>
          <TabsContent value="history" className="mt-4">{renderList(historyAnnouncements)}</TabsContent>
          <TabsContent value="all" className="mt-4">{renderList(announcements)}</TabsContent>
        </Tabs>
      )}
    </div>
  );
};

export default Announcements;
