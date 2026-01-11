import { ExternalLink, Github } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import project1 from '@/assets/project-1.jpg';
import project2 from '@/assets/project-2.jpg';
import project3 from '@/assets/project-3.jpg';

const Projects = () => {
  const projects = [
    {
      id: 1,
      title: 'Dashboard Analytics',
      description: 'Dashboard moderno para análise de dados com gráficos interativos e tempo real.',
      image: project1,
      technologies: ['React', 'TypeScript', 'Chart.js', 'Tailwind CSS'],
      liveUrl: '#',
      githubUrl: '#',
      status: 'Pronto'
    },
    {
      id: 2,
      title: 'App Mobile Fitness',
      description: 'Aplicativo móvel para acompanhamento de exercícios e metas de fitness.',
      image: project2,
      technologies: ['React Native', 'Node.js', 'MongoDB', 'Socket.io'],
      liveUrl: '#',
      githubUrl: '#',
      status: 'Em Desenvolvimento'
    },
    {
      id: 3,
      title: 'E-commerce Platform',
      description: 'Plataforma completa de e-commerce com pagamentos integrados e painel admin.',
      image: project3,
      technologies: ['Next.js', 'Stripe', 'PostgreSQL', 'Prisma'],
      liveUrl: '#',
      githubUrl: '#',
      status: 'Fora do Ar'
    },
    {
      id: 4,
      title: 'Sistema de Gerenciamento',
      description: 'Sistema completo de gerenciamento para pequenas empresas.',
      image: project1,
      technologies: ['Vue.js', 'Laravel', 'MySQL', 'Bootstrap'],
      liveUrl: '#',
      githubUrl: '#',
      status: 'Pronto'
    },
    {
      id: 5,
      title: 'App de Delivery',
      description: 'Aplicativo de delivery com sistema de pedidos em tempo real.',
      image: project2,
      technologies: ['React Native', 'Firebase', 'Redux', 'Expo'],
      liveUrl: '#',
      githubUrl: '#',
      status: 'Em Desenvolvimento'
    },
    {
      id: 6,
      title: 'Landing Page Corporativa',
      description: 'Landing page moderna e responsiva para empresa de tecnologia.',
      image: project3,
      technologies: ['HTML', 'CSS', 'JavaScript', 'GSAP'],
      liveUrl: '#',
      githubUrl: '#',
      status: 'Pronto'
    },
  ];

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
    <section id="projects" className="py-20 bg-secondary/20">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16 fade-in">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Meus <span className="text-primary">Projetos</span>
            </h2>
            <div className="w-20 h-1 bg-primary mx-auto rounded-full mb-4"></div>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Alguns dos projetos que desenvolvi recentemente
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.slice(0, 6).map((project, index) => (
              <Card 
                key={project.id}
                className="portfolio-card group fade-in"
                style={{ animationDelay: `${index * 0.2}s` }}
              >
                <div className="relative overflow-hidden rounded-t-lg">
                  <img 
                    src={project.image} 
                    alt={project.title}
                    className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute top-2 right-2">
                    <Badge className={getStatusColor(project.status)}>
                      {project.status}
                    </Badge>
                  </div>
                  <div className="absolute inset-0 bg-primary/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center space-x-4">
                    {project.status === 'Pronto' && (
                      <Button size="sm" variant="secondary" asChild>
                        <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Ver Projeto
                        </a>
                      </Button>
                    )}
                    <Button size="sm" variant="outline" asChild>
                      <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                        <Github className="h-4 w-4 mr-2" />
                        Código
                      </a>
                    </Button>
                  </div>
                </div>

                <CardHeader>
                  <CardTitle className="text-xl group-hover:text-primary transition-colors">
                    {project.title}
                  </CardTitle>
                  <CardDescription className="text-muted-foreground">
                    {project.description}
                  </CardDescription>
                </CardHeader>

                <CardContent>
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
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-12 fade-in">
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
};

export default Projects;