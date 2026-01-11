import { useState } from 'react';
import { Mail, Reply, Trash2, MailOpen, Search, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useMessages, Message } from '@/contexts/MessagesContext';

const Messages = () => {
  const { messages, updateMessageStatus, deleteMessage, getUnreadCount } = useMessages();
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const { toast } = useToast();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleMessageClick = (message: Message) => {
    if (message.status === 'unread') {
      updateMessageStatus(message.id, 'read');
    }
    setSelectedMessage(message);
    setIsDialogOpen(true);
  };

  const handleReply = () => {
    if (!selectedMessage) return;
    
    updateMessageStatus(selectedMessage.id, 'replied');
    
    toast({
      title: "Resposta enviada!",
      description: `Email enviado para ${selectedMessage.name}`,
    });
    
    setReplyText('');
    setIsDialogOpen(false);
  };

  const handleDelete = (messageId: number) => {
    deleteMessage(messageId);
    toast({
      title: "Mensagem excluída",
      description: "A mensagem foi removida com sucesso.",
      variant: "destructive"
    });
    
    if (selectedMessage?.id === messageId) {
      setIsDialogOpen(false);
    }
  };

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'unread':
        return { label: 'Nova', color: 'bg-blue-500/10 text-blue-500 border-blue-500/20' };
      case 'read':
        return { label: 'Lida', color: 'bg-gray-500/10 text-gray-500 border-gray-500/20' };
      case 'replied':
        return { label: 'Respondida', color: 'bg-green-500/10 text-green-500 border-green-500/20' };
      default:
        return { label: 'Nova', color: 'bg-blue-500/10 text-blue-500 border-blue-500/20' };
    }
  };

  const filteredMessages = messages.filter(message => {
    const matchesSearch = message.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         message.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         message.subject.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || message.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const unreadCount = getUnreadCount();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Mensagens</h1>
          <p className="text-muted-foreground mt-2">
            {unreadCount} mensagem{unreadCount !== 1 ? 's' : ''} não lida{unreadCount !== 1 ? 's' : ''}
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          <Mail className="h-5 w-5 text-primary" />
          <span className="text-sm font-medium">{messages.length} mensagens</span>
        </div>
      </div>

      {/* Filters */}
      <Card className="portfolio-card">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar mensagens..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 bg-background border border-border rounded-md text-sm"
              >
                <option value="all">Todas</option>
                <option value="unread">Não lidas</option>
                <option value="read">Lidas</option>
                <option value="replied">Respondidas</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Messages List */}
      <div className="space-y-4">
        {filteredMessages.map((message) => {
          const statusInfo = getStatusInfo(message.status);
          
          return (
            <Card 
              key={message.id} 
              className={`portfolio-card cursor-pointer transition-all hover:scale-[1.02] ${
                message.status === 'unread' ? 'border-primary/50' : ''
              }`}
              onClick={() => handleMessageClick(message)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-3">
                      <CardTitle className="text-lg">{message.name}</CardTitle>
                      <Badge className={statusInfo.color}>
                        {statusInfo.label}
                      </Badge>
                    </div>
                    <CardDescription>
                      {message.email} • {formatDate(message.date)}
                    </CardDescription>
                  </div>
                  
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(message.id);
                    }}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              
              <CardContent>
                <h4 className="font-medium mb-2">{message.subject}</h4>
                <p className="text-muted-foreground text-sm line-clamp-2">
                  {message.message}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredMessages.length === 0 && (
        <Card className="portfolio-card">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
              <Mail className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Nenhuma mensagem encontrada</h3>
            <p className="text-muted-foreground text-center">
              {searchTerm || statusFilter !== 'all' 
                ? 'Tente ajustar os filtros de busca'
                : 'Você ainda não recebeu mensagens através do formulário de contato'
              }
            </p>
          </CardContent>
        </Card>
      )}

      {/* Message Detail Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          {selectedMessage && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center justify-between">
                  <span>{selectedMessage.subject}</span>
                  <Badge className={getStatusInfo(selectedMessage.status).color}>
                    {getStatusInfo(selectedMessage.status).label}
                  </Badge>
                </DialogTitle>
                <DialogDescription>
                  De: {selectedMessage.name} ({selectedMessage.email}) • {formatDate(selectedMessage.date)}
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-6">
                <div className="bg-secondary/20 p-4 rounded-lg">
                  <p className="leading-relaxed">{selectedMessage.message}</p>
                </div>
                
                <div>
                  <label className="text-sm font-medium">Resposta:</label>
                  <Textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Digite sua resposta..."
                    rows={4}
                    className="mt-2"
                  />
                </div>
                
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Fechar
                  </Button>
                  <Button onClick={handleReply} disabled={!replyText.trim()}>
                    <Reply className="mr-2 h-4 w-4" />
                    Enviar Resposta
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Messages;