import { useState } from 'react';
import { Plus, Edit, Trash2, ExternalLink, Upload, Eye, EyeOff, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { useProjects, ProjectFormData } from '@/hooks/useProjects';
import { Loader2 } from 'lucide-react';

const Projects = () => {
  const { projects, loading, createProject, updateProject, deleteProject } = useProjects();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<ProjectFormData>({
    title: '',
    description: '',
    image_url: '',
    project_url: '',
    technologies: '',
    category: '',
    featured: false,
    status: 'published',
    recent_duration: ''
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result as string);
        setFormData({ ...formData, image_url: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      if (editingProject) {
        await updateProject(editingProject, formData);
      } else {
        await createProject(formData);
      }
      resetForm();
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      image_url: '',
      project_url: '',
      technologies: '',
      category: '',
      featured: false,
      status: 'published',
      recent_duration: ''
    });
    setEditingProject(null);
    setImagePreview('');
    setIsDialogOpen(false);
  };

  const handleEdit = (project: any) => {
    setEditingProject(project.id);
    // Calculate remaining days if recent_until is set and in the future
    let recentDuration = '';
    if (project.recent_until) {
      const remaining = new Date(project.recent_until).getTime() - Date.now();
      if (remaining > 0) {
        const days = Math.ceil(remaining / 86400000);
        if (days <= 1) recentDuration = '1';
        else if (days <= 3) recentDuration = '3';
        else if (days <= 7) recentDuration = '7';
        else if (days <= 14) recentDuration = '14';
        else recentDuration = '30';
      }
    }
    setFormData({
      title: project.title,
      description: project.description || '',
      image_url: project.image_url || '',
      project_url: project.project_url || '',
      technologies: project.technologies?.join(', ') || '',
      category: project.category || '',
      featured: project.featured || false,
      status: project.status || 'draft',
      recent_duration: recentDuration
    });
    setImagePreview(project.image_url || '');
    setIsDialogOpen(true);
  };

  const handleDelete = async (projectId: string) => {
    if (confirm('Tem certeza que deseja excluir este projeto?')) {
      await deleteProject(projectId);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const getStatusColor = (status: string | null) => {
    switch (status) {
      case 'published':
        return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'draft':
        return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      default:
        return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    }
  };

  const getStatusLabel = (status: string | null) => {
    return status === 'published' ? 'Publicado' : 'Rascunho';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Projetos</h1>
          <p className="text-muted-foreground mt-2">
            Gerencie os projetos do seu portfólio
          </p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { resetForm(); setIsDialogOpen(true); }}>
              <Plus className="mr-2 h-4 w-4" />
              Novo Projeto
            </Button>
          </DialogTrigger>
          
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingProject ? 'Editar Projeto' : 'Novo Projeto'}
              </DialogTitle>
              <DialogDescription>
                {editingProject 
                  ? 'Atualize as informações do projeto'
                  : 'Adicione um novo projeto ao seu portfólio'
                }
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Título *</label>
                  <Input
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    className="mt-1"
                    required
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium">Categoria</label>
                  <Input
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    placeholder="Web, Mobile, API..."
                    className="mt-1"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Descrição *</label>
                <Textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="mt-1"
                  rows={3}
                  required
                />
              </div>

              <div>
                <label className="text-sm font-medium">Tecnologias (separadas por vírgula)</label>
                <Input
                  name="technologies"
                  value={formData.technologies}
                  onChange={handleInputChange}
                  placeholder="React, TypeScript, Node.js"
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-sm font-medium">URL do Projeto</label>
                <Input
                  name="project_url"
                  value={formData.project_url}
                  onChange={handleInputChange}
                  placeholder="https://exemplo.com"
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-sm font-medium">Imagem do Projeto</label>
                <div className="mt-1 space-y-4">
                  <div className="flex items-center space-x-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => document.getElementById('image-upload')?.click()}
                      className="w-full"
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      Escolher Imagem
                    </Button>
                    <input
                      id="image-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </div>
                  
                  {imagePreview && (
                    <div className="relative w-full h-32 bg-muted rounded-lg overflow-hidden">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  
                  <div className="text-sm text-muted-foreground">
                    <p>Ou insira uma URL da imagem:</p>
                    <Input
                      name="image_url"
                      value={formData.image_url}
                      onChange={handleInputChange}
                      placeholder="https://exemplo.com/imagem.jpg"
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3 p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center space-x-4 flex-wrap gap-y-2">
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={formData.featured}
                      onCheckedChange={(checked) => setFormData({ ...formData, featured: checked })}
                    />
                    <label className="text-sm font-medium">Destaque</label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={formData.status === 'published'}
                      onCheckedChange={(checked) => setFormData({ ...formData, status: checked ? 'published' : 'draft' })}
                    />
                    <label className="text-sm font-medium">
                      {formData.status === 'published' ? (
                        <span className="flex items-center gap-1">
                          <Eye className="h-4 w-4" /> Publicado
                        </span>
                      ) : (
                        <span className="flex items-center gap-1">
                          <EyeOff className="h-4 w-4" /> Rascunho
                        </span>
                      )}
                    </label>
                  </div>
                </div>

                <div className="border-t pt-3">
                  <label className="text-sm font-medium flex items-center gap-1 mb-2">
                    <Clock className="h-4 w-4" /> Tag "Recente"
                  </label>
                  <div className="flex items-center gap-2 flex-wrap">
                    <select
                      className="text-sm border rounded-md px-3 py-1.5 bg-background"
                      value={formData.recent_duration || ''}
                      onChange={(e) => setFormData({ ...formData, recent_duration: e.target.value })}
                    >
                      <option value="">Sem tag</option>
                      <option value="1">1 dia</option>
                      <option value="3">3 dias</option>
                      <option value="7">7 dias</option>
                      <option value="14">14 dias</option>
                      <option value="30">30 dias</option>
                    </select>
                    <span className="text-xs text-muted-foreground">
                      A tag desaparece automaticamente após o tempo selecionado
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {editingProject ? 'Atualizar' : 'Criar'} Projeto
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((project) => (
          <Card key={project.id} className="group">
            <div className="relative overflow-hidden rounded-t-lg">
              {project.image_url ? (
                <img 
                  src={project.image_url} 
                  alt={project.title}
                  className="w-full h-48 object-cover"
                />
              ) : (
                <div className="w-full h-48 bg-muted flex items-center justify-center">
                  <span className="text-muted-foreground">Sem imagem</span>
                </div>
              )}
              <div className="absolute top-2 right-2 flex gap-2">
                <Badge className={getStatusColor(project.status)}>
                  {getStatusLabel(project.status)}
                </Badge>
                {project.featured && (
                  <Badge className="bg-primary/10 text-primary border-primary/20">
                    Destaque
                  </Badge>
                )}
                {(project as any).recent_until && new Date((project as any).recent_until) > new Date() && (
                  <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                    <Clock className="h-3 w-3 mr-1" />
                    Recente
                  </Badge>
                )}
              </div>
            </div>

            <CardHeader>
              <CardTitle className="text-lg">{project.title}</CardTitle>
              <CardDescription className="text-sm line-clamp-2">
                {project.description}
              </CardDescription>
            </CardHeader>

            <CardContent>
              <div className="space-y-4">
                {/* Technologies */}
                {project.technologies && project.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {project.technologies.map((tech) => (
                      <Badge key={tech} variant="outline" className="text-xs">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                )}

                {/* Links */}
                <div className="flex space-x-2">
                  {project.project_url && (
                    <Button size="sm" variant="outline" asChild>
                      <a href={project.project_url} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-3 w-3 mr-1" />
                        Ver Projeto
                      </a>
                    </Button>
                  )}
                </div>

                {/* Actions */}
                <div className="flex justify-between pt-2 border-t">
                  <Button 
                    size="sm" 
                    variant="ghost"
                    onClick={() => handleEdit(project)}
                  >
                    <Edit className="h-3 w-3 mr-1" />
                    Editar
                  </Button>
                  
                  <Button 
                    size="sm" 
                    variant="ghost"
                    onClick={() => handleDelete(project.id)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-3 w-3 mr-1" />
                    Excluir
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {projects.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
              <Plus className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Nenhum projeto encontrado</h3>
            <p className="text-muted-foreground text-center mb-4">
              Comece adicionando seu primeiro projeto ao portfólio
            </p>
            <Button onClick={() => setIsDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Adicionar Projeto
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Projects;
