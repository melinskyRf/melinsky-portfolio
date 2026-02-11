import { useState } from 'react';
import { Plus, Trash2, Edit2, Eye, EyeOff, Megaphone, Rocket, Info, AlertTriangle, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { useAnnouncements, type Announcement } from '@/hooks/useAnnouncements';

const typeConfig = {
  info: { label: 'Informação', icon: Info, color: 'text-blue-400', bg: 'bg-blue-500/10' },
  success: { label: 'Sucesso', icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-500/10' },
  warning: { label: 'Atenção', icon: AlertTriangle, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
  new_project: { label: 'Novo Projeto', icon: Rocket, color: 'text-primary', bg: 'bg-primary/10' },
};

const Announcements = () => {
  const { announcements, loading, createAnnouncement, updateAnnouncement, deleteAnnouncement, toggleActive } = useAnnouncements();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ title: '', message: '', type: 'info' as Announcement['type'], active: true });

  const resetForm = () => {
    setForm({ title: '', message: '', type: 'info', active: true });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async () => {
    if (!form.title || !form.message) return;
    if (editingId) {
      await updateAnnouncement(editingId, form);
    } else {
      await createAnnouncement(form);
    }
    resetForm();
  };

  const startEdit = (a: Announcement) => {
    setForm({ title: a.title, message: a.message, type: a.type, active: a.active });
    setEditingId(a.id);
    setShowForm(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Megaphone className="h-7 w-7" /> Avisos
          </h1>
          <p className="text-muted-foreground mt-1">Gerencie avisos exibidos no site para visitantes</p>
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
            <div className="flex flex-wrap gap-4 items-end">
              <div className="flex-1 min-w-[180px]">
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
              <div className="flex items-center gap-2">
                <Switch checked={form.active} onCheckedChange={(v) => setForm({ ...form, active: v })} />
                <span className="text-sm">{form.active ? 'Ativo' : 'Inativo'}</span>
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
      ) : announcements.length === 0 ? (
        <Card className="portfolio-card">
          <CardContent className="py-12 text-center text-muted-foreground">
            <Megaphone className="h-12 w-12 mx-auto mb-4 opacity-30" />
            <p>Nenhum aviso criado ainda.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {announcements.map((a) => {
            const config = typeConfig[a.type] || typeConfig.info;
            const Icon = config.icon;
            return (
              <Card key={a.id} className={`portfolio-card ${!a.active ? 'opacity-50' : ''}`}>
                <CardContent className="py-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className={`p-2 rounded-lg ${config.bg} flex-shrink-0`}>
                        <Icon className={`h-5 w-5 ${config.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold truncate">{a.title}</h3>
                          <Badge variant={a.active ? 'default' : 'secondary'}>
                            {a.active ? 'Ativo' : 'Inativo'}
                          </Badge>
                          <Badge variant="outline">{config.label}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2">{a.message}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(a.created_at).toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <Button size="icon" variant="ghost" onClick={() => toggleActive(a.id, !a.active)}>
                        {a.active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => startEdit(a)}>
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" className="text-destructive" onClick={() => deleteAnnouncement(a.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Announcements;
