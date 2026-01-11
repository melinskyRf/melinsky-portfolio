import { useState } from 'react';
import { Plus, Edit, Trash2, ExternalLink, Github, Upload, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import project1 from '@/assets/project-1.jpg';
import project2 from '@/assets/project-2.jpg';
import project3 from '@/assets/project-3.jpg';

const Projects = () => {
  const [projects, setProjects] = useState([
    {
      id: 1,
      title: 'Dashboard Analytics',
      description: 'Dashboard moderno para análise de dados com gráficos interativos e tempo real.',
      image: project1,
      technologies: ['React', 'TypeScript', 'Chart.js', 'Tailwind CSS'],
      liveUrl: 'https://exemplo.com',
      githubUrl: 'https://github.com/exemplo',
      status: 'Pronto'
    },
    {
      id: 2,
      title: 'App Mobile Fitness',
      description: 'Aplicativo móvel para acompanhamento de exercícios e metas de fitness.',
      image: project2,
      technologies: ['React Native', 'Node.js', 'MongoDB', 'Socket.io'],
      liveUrl: 'https://exemplo.com',
      githubUrl: 'https://github.com/exemplo',
      status: 'Em Desenvolvimento'
    },
    {
      id: 3,
      title: 'E-commerce Platform',
      description: 'Plataforma completa de e-commerce com pagamentos integrados e painel admin.',
      image: project3,
      technologies: ['Next.js', 'Stripe', 'PostgreSQL', 'Prisma'],
      liveUrl: 'https://exemplo.com',
      githubUrl: 'https://github.com/exemplo',
      status: 'Fora do Ar'
    }
  ]);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<any>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    image: '',
    technologies: '',
    liveUrl: '',
    githubUrl: '',
    status: 'Em Desenvolvimento'
  });

  const { toast } = useToast();

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result as string);
        setFormData({ ...formData, image: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingProject) {
      // Editar projeto existente
      setProjects(projects.map(p => 
        p.id === editingProject.id 
          ? { 
              ...p, 
              ...formData,
              technologies: formData.technologies.split(',').map(tech => tech.trim())
            }
          : p
      ));
      toast({
        title: "Projeto atualizado!",
        description: "As alterações foram salvas com sucesso.",
      });
    } else {
      // Criar novo projeto
      const newProject = {
        id: Date.now(),
        ...formData,
        technologies: formData.technologies.split(',').map(tech => tech.trim()),
        image: formData.image || project1 // placeholder
      };
      setProjects([...projects, newProject]);
      toast({
        title: "Projeto criado!",
        description: "Novo projeto adicionado ao portfólio.",
      });
    }

    resetForm();
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      image: '',
      technologies: '',
      liveUrl: '',
      githubUrl: '',
      status: 'Em Desenvolvimento'
    });
    setEditingProject(null);
    setImageFile(null);
    setImagePreview('');
    setIsDialogOpen(false);
  };

  const handleEdit = (project: any) => {
    setEditingProject(project);
    setFormData({
      ...project,
      technologies: project.technologies.join(', ')
    });
    setImagePreview(project.image);
    setIsDialogOpen(true);
  };

  const handleDelete = (projectId: number) => {
    setProjects(projects.filter(p => p.id !== projectId));
    toast({
      title: "Projeto removido",
      description: "O projeto foi removido do portfólio.",
      variant: "destructive"
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pronto':
        return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'Em Desenvolvimento':
        return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'Fora do Ar':
        return 'bg-red-500/10 text-red-500 border-red-500/20';
      case 'Pausado':
        return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
      default:
        return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    }
  };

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
            <Button onClick={() => setEditingProject(null)}>
              <Plus className="mr-2 h-4 w-4" />
              Novo Projeto
            </Button>
          </DialogTrigger>
          
          <DialogContent className="max-w-2xl">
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
                  <label className="text-sm font-medium">Título</label>
                  <Input
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    className="mt-1"
                    required
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium">Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="mt-1 w-full px-3 py-2 bg-background border border-border rounded-md"
                  >
                    <option value="Em Desenvolvimento">Em Desenvolvimento</option>
                    <option value="Pronto">Pronto</option>
                    <option value="Fora do Ar">Fora do Ar</option>
                    <option value="Pausado">Pausado</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Descrição</label>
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
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">URL do Projeto</label>
                  <Input
                    name="liveUrl"
                    value={formData.liveUrl}
                    onChange={handleInputChange}
                    placeholder="https://exemplo.com"
                    className="mt-1"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium">URL do GitHub</label>
                  <Input
                    name="githubUrl"
                    value={formData.githubUrl}
                    onChange={handleInputChange}
                    placeholder="https://github.com/usuario/projeto"
                    className="mt-1"
                  />
                </div>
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
                      name="image"
                      value={formData.image}
                      onChange={handleInputChange}
                      placeholder="https://exemplo.com/imagem.jpg"
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancelar
                </Button>
                <Button type="submit">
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
          <Card key={project.id} className="portfolio-card group">
            <div className="relative overflow-hidden rounded-t-lg">
              <img 
                src={project.image} 
                alt={project.title}
                className="w-full h-48 object-cover"
              />
              <div className="absolute top-2 right-2">
                <Badge className={getStatusColor(project.status)}>
                  {project.status}
                </Badge>
              </div>
            </div>

            <CardHeader>
              <CardTitle className="text-lg">{project.title}</CardTitle>
              <CardDescription className="text-sm">
                {project.description}
              </CardDescription>
            </CardHeader>

            <CardContent>
              <div className="space-y-4">
                {/* Technologies */}
                <div className="flex flex-wrap gap-1">
                  {project.technologies.map((tech) => (
                    <Badge key={tech} variant="outline" className="text-xs">
                      {tech}
                    </Badge>
                  ))}
                </div>

                {/* Links */}
                <div className="flex space-x-2">
                  {project.liveUrl && (
                    <Button size="sm" variant="outline" asChild>
                      <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-3 w-3 mr-1" />
                        Demo
                      </a>
                    </Button>
                  )}
                  {project.githubUrl && (
                    <Button size="sm" variant="outline" asChild>
                      <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                        <Github className="h-3 w-3 mr-1" />
                        Código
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
        <Card className="portfolio-card">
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