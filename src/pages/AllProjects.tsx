import { useState, useEffect } from 'react';
import { ExternalLink, ArrowLeft, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import project1 from '@/assets/project-1.jpg';

interface Project {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  project_url: string | null;
  technologies: string[] | null;
  category: string | null;
  featured: boolean | null;
  recent_until: string | null;
}

const AllProjects = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const { data, error } = await supabase
          .from('public_projects' as any)
          .select('id, title, description, image_url, project_url, technologies, category, featured, recent_until')
          .order('featured', { ascending: false })
          .order('created_at', { ascending: false });

        if (error) throw error;
        setProjects((data as unknown as Project[]) || []);
      } catch (error) {
        console.error('Error fetching projects:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Header com navegação */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center space-x-2 hover:text-primary transition-colors">
              <ArrowLeft className="h-5 w-5" />
              <span className="font-medium">Voltar</span>
            </Link>
            <h1 className="text-2xl font-bold">Todos os Projetos</h1>
            <div></div>
          </div>
        </div>
      </header>

      {/* Conteúdo principal */}
      <main className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold mb-6">
                Portfólio <span className="text-primary">Completo</span>
              </h2>
              <div className="w-20 h-1 bg-primary mx-auto rounded-full mb-4"></div>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Explore todos os projetos que desenvolvi ao longo da minha carreira
              </p>
            </div>

            {loading ? (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : projects.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-xl text-muted-foreground">
                  Novos projetos serão adicionados em breve
                </p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {projects.map((project, index) => (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.5, delay: (index % 4) * 0.1, ease: "easeOut" }}
                  >
                  <Card className="portfolio-card group h-full">
                    <div className="relative overflow-hidden rounded-t-lg">
                      <img 
                        src={project.image_url || project1} 
                        alt={project.title}
                        className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      {project.recent_until && new Date(project.recent_until) > new Date() && (
                        <div className="absolute top-2 left-2">
                          <Badge className="bg-emerald-500/90 text-white">
                            Recente
                          </Badge>
                        </div>
                      )}
                      {project.featured && (
                        <div className="absolute top-2 right-2">
                          <Badge className="bg-primary/90 text-primary-foreground">
                            Destaque
                          </Badge>
                        </div>
                      )}
                      {project.project_url && (
                        <div className="absolute inset-0 bg-primary/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                          <Button size="sm" variant="secondary" asChild>
                            <a href={project.project_url} target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="h-4 w-4 mr-2" />
                              Ver Projeto
                            </a>
                          </Button>
                        </div>
                      )}
                    </div>

                    <CardHeader>
                      <CardTitle className="text-lg group-hover:text-primary transition-colors">
                        {project.title}
                      </CardTitle>
                      <CardDescription className="text-muted-foreground text-sm line-clamp-2">
                        {project.description}
                      </CardDescription>
                    </CardHeader>

                    <CardContent>
                      {project.technologies && project.technologies.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {project.technologies.slice(0, 3).map((tech) => (
                            <span 
                              key={tech}
                              className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full"
                            >
                              {tech}
                            </span>
                          ))}
                          {project.technologies.length > 3 && (
                            <span className="px-2 py-1 bg-muted text-muted-foreground text-xs rounded-full">
                              +{project.technologies.length - 3}
                            </span>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AllProjects;
