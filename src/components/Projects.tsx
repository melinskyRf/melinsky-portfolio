import { useState, useEffect, memo, useCallback } from 'react';
import { ExternalLink, Loader2 } from 'lucide-react';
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
}

const ProjectCard = memo(({ project }: { project: Project }) => (
  <Card className="portfolio-card group">
    <div className="relative overflow-hidden rounded-t-lg">
      <img 
        src={project.image_url || project1} 
        alt={project.title}
        className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500"
        loading="lazy"
        width={400}
        height={192}
      />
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
      <CardTitle className="text-xl group-hover:text-primary transition-colors">
        {project.title}
      </CardTitle>
      <CardDescription className="text-muted-foreground line-clamp-2">
        {project.description}
      </CardDescription>
    </CardHeader>

    <CardContent>
      {project.technologies && project.technologies.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {project.technologies.map((tech) => (
            <span 
              key={tech}
              className="px-3 py-1 bg-primary/10 text-primary text-sm rounded-full"
            >
              {tech}
            </span>
          ))}
        </div>
      )}
    </CardContent>
  </Card>
));

ProjectCard.displayName = 'ProjectCard';

const Projects = memo(() => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProjects = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('public_projects' as any)
        .select('id, title, description, image_url, project_url, technologies, category, featured')
        .order('featured', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(6);

      if (error) throw error;
      setProjects((data as unknown as Project[]) || []);
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  if (loading) {
    return (
      <section id="projects" className="py-20 bg-secondary/20">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </div>
      </section>
    );
  }

  if (projects.length === 0) {
    return (
      <section id="projects" className="py-20 bg-secondary/20">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold mb-6">
                Meus <span className="text-primary">Projetos</span>
              </h2>
              <div className="w-20 h-1 bg-primary mx-auto rounded-full mb-4" />
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Novos projetos serão adicionados em breve
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="projects" className="py-20 bg-secondary/20">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              <span className="block">Meus</span>
              <span className="text-primary">Projetos</span>
            </h2>
            <div className="w-20 h-1 bg-primary mx-auto rounded-full mb-4" />
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Alguns dos projetos que desenvolvi recentemente
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>

          <div className="text-center mt-12">
            <Button variant="outline" size="lg" className="hover:bg-primary hover:text-primary-foreground" asChild>
              <Link to="/projects">
                Ver Todos os Projetos
                <ExternalLink className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
});

Projects.displayName = 'Projects';

export default Projects;
