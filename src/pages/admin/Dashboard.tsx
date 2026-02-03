import { BarChart3, Users, Mail, Eye, Check, X, Clock, MessageSquare } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useMessages } from '@/contexts/MessagesContext';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

const Dashboard = () => {
  const { messages, updateMessageStatus, getUnreadCount, loading: messagesLoading } = useMessages();
  const navigate = useNavigate();
  const [projectsCount, setProjectsCount] = useState<number | null>(null);
  const [totalMessages, setTotalMessages] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Fetch projects count
        const { count: projCount } = await supabase
          .from('projects')
          .select('*', { count: 'exact', head: true });
        
        setProjectsCount(projCount ?? 0);
        
        // Total messages count
        const { count: msgCount } = await supabase
          .from('contact_messages')
          .select('*', { count: 'exact', head: true });
        
        setTotalMessages(msgCount ?? 0);
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchStats();
  }, []);

  const unreadCount = getUnreadCount();
  
  const stats = [
    {
      title: 'Visualizações',
      value: '—',
      description: 'Em breve',
      icon: Eye,
      color: 'text-blue-500',
      loading: false
    },
    {
      title: 'Projetos',
      value: projectsCount?.toString() ?? '0',
      description: 'Total de projetos',
      icon: BarChart3,
      color: 'text-green-500',
      loading: loading
    },
    {
      title: 'Mensagens',
      value: unreadCount.toString(),
      description: `${totalMessages ?? 0} total`,
      icon: Mail,
      color: 'text-orange-500',
      loading: messagesLoading
    },
    {
      title: 'Visitantes',
      value: '—',
      description: 'Em breve',
      icon: Users,
      color: 'text-purple-500',
      loading: false
    }
  ];

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Agora mesmo';
    if (diffInHours < 24) return `${diffInHours}h atrás`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d atrás`;
  };

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'unread':
        return { label: 'Não lida', variant: 'destructive' as const, icon: Mail };
      case 'read':
        return { label: 'Lida', variant: 'secondary' as const, icon: Check };
      case 'replied':
        return { label: 'Respondida', variant: 'default' as const, icon: MessageSquare };
      case 'in_progress':
        return { label: 'Em andamento', variant: 'outline' as const, icon: Clock };
      case 'rejected':
        return { label: 'Não cliente', variant: 'destructive' as const, icon: X };
      default:
        return { label: 'Não lida', variant: 'destructive' as const, icon: Mail };
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground mt-2">
          Bem-vindo de volta! Aqui está um resumo do seu portfólio.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.title} className="portfolio-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              {stat.loading ? (
                <Skeleton className="h-8 w-16 mb-1" />
              ) : (
                <div className="text-2xl font-bold">{stat.value}</div>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Messages */}
        <Card className="portfolio-card">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Mail className="mr-2 h-5 w-5" />
              Mensagens Recentes
            </CardTitle>
            <CardDescription>
              Últimas mensagens recebidas através do formulário de contato
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {messages.slice(0, 3).map((message) => {
                const statusInfo = getStatusInfo(message.status);
                return (
                  <div key={message.id} className="p-4 rounded-lg bg-secondary/20 hover:bg-secondary/40 transition-colors border border-border">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start space-x-3 flex-1 min-w-0">
                        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                          <statusInfo.icon className="w-4 h-4 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-1">
                            <p className="font-medium text-sm truncate">{message.name}</p>
                            <Badge variant={statusInfo.variant} className="flex-shrink-0">
                              <statusInfo.icon className="w-3 h-3 mr-1" />
                              {statusInfo.label}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground truncate">{message.email}</p>
                          <p className="text-sm font-medium truncate mb-1">{message.subject}</p>
                          <p className="text-sm text-muted-foreground line-clamp-2 break-words">
                            {message.message}
                          </p>
                          <p className="text-xs text-muted-foreground mt-2">{formatTimeAgo(message.date)}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-2 mt-3">
                      <Button
                        size="sm"
                        variant={message.status === 'read' ? 'default' : 'outline'}
                        onClick={() => updateMessageStatus(message.id, 'read')}
                        className="text-xs"
                      >
                        <Check className="w-3 h-3 mr-1" />
                        Marcar como lida
                      </Button>
                      
                      <Button
                        size="sm"
                        variant={message.status === 'replied' ? 'default' : 'outline'}
                        onClick={() => updateMessageStatus(message.id, 'replied')}
                        className="text-xs"
                      >
                        <MessageSquare className="w-3 h-3 mr-1" />
                        Respondida
                      </Button>
                      
                      <Button
                        size="sm"
                        variant={message.status === 'in_progress' ? 'default' : 'outline'}
                        onClick={() => updateMessageStatus(message.id, 'in_progress')}
                        className="text-xs"
                      >
                        <Clock className="w-3 h-3 mr-1" />
                        Em andamento
                      </Button>
                      
                      <Button
                        size="sm"
                        variant={message.status === 'rejected' ? 'destructive' : 'outline'}
                        onClick={() => updateMessageStatus(message.id, 'rejected')}
                        className="text-xs"
                      >
                        <X className="w-3 h-3 mr-1" />
                        Não cliente
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="portfolio-card">
          <CardHeader>
            <CardTitle>Ações Rápidas</CardTitle>
            <CardDescription>
              Tarefas comuns do painel administrativo
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <button 
                onClick={() => navigate('/admin/projects')}
                className="w-full p-3 text-left rounded-lg bg-primary/5 hover:bg-primary/10 transition-colors border border-primary/20"
              >
                <h4 className="font-medium">Adicionar Novo Projeto</h4>
                <p className="text-sm text-muted-foreground">
                  Cadastre um novo projeto no seu portfólio
                </p>
              </button>
              
              <button 
                onClick={() => navigate('/admin/profile')}
                className="w-full p-3 text-left rounded-lg bg-secondary/20 hover:bg-secondary/40 transition-colors border border-border"
              >
                <h4 className="font-medium">Atualizar Perfil</h4>
                <p className="text-sm text-muted-foreground">
                  Edite suas informações pessoais
                </p>
              </button>
              
              <button 
                onClick={() => navigate('/admin/messages')}
                className="w-full p-3 text-left rounded-lg bg-secondary/20 hover:bg-secondary/40 transition-colors border border-border"
              >
                <h4 className="font-medium">Ver Mensagens</h4>
                <p className="text-sm text-muted-foreground">
                  Responda aos contatos recebidos
                </p>
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;