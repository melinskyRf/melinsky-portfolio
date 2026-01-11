import { ExternalLink, Github, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import project1 from '@/assets/project-1.jpg';
import project2 from '@/assets/project-2.jpg';
import project3 from '@/assets/project-3.jpg';

const AllProjects = () => {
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
    {
      id: 7,
      title: 'Blog Pessoal',
      description: 'Blog pessoal com sistema de comentários e categorias.',
      image: project1,
      technologies: ['Gatsby', 'GraphQL', 'Contentful', 'Netlify'],
      liveUrl: '#',
      githubUrl: '#',
      status: 'Pronto'
    },
    {
      id: 8,
      title: 'Sistema de Vendas',
      description: 'Sistema completo de vendas com relatórios e dashboard.',
      image: project2,
      technologies: ['Angular', 'ASP.NET', 'SQL Server', 'Chart.js'],
      liveUrl: '#',
      githubUrl: '#',
      status: 'Pausado'
    }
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
            <div className="text-center mb-16 fade-in">
              <h2 className="text-4xl md:text-5xl font-bold mb-6">
                Portfólio <span className="text-primary">Completo</span>
              </h2>
              <div className="w-20 h-1 bg-primary mx-auto rounded-full mb-4"></div>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Explore todos os projetos que desenvolvi ao longo da minha carreira
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {projects.map((project, index) => (
                <Card 
                  key={project.id}
                  className="portfolio-card group fade-in"
                  style={{ animationDelay: `${index * 0.1}s` }}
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
                    <CardTitle className="text-lg group-hover:text-primary transition-colors">
                      {project.title}
                    </CardTitle>
                    <CardDescription className="text-muted-foreground text-sm">
                      {project.description}
                    </CardDescription>
                  </CardHeader>

                  <CardContent>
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
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AllProjects;