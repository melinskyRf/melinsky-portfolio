import { createContext, useContext, useState, ReactNode } from 'react';

export interface Message {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  date: string;
  status: 'unread' | 'read' | 'replied' | 'in_progress' | 'rejected';
}

interface MessagesContextType {
  messages: Message[];
  updateMessageStatus: (id: number, status: Message['status']) => void;
  deleteMessage: (id: number) => void;
  getUnreadCount: () => number;
}

const MessagesContext = createContext<MessagesContextType | undefined>(undefined);

const initialMessages: Message[] = [
  {
    id: 1,
    name: 'Maria Silva',
    email: 'maria@exemplo.com',
    subject: 'Interessada em parceria',
    message: 'Olá Rafael! Vi seu portfólio e fiquei muito impressionada. Gostaria de conversar sobre uma possível parceria para um projeto de e-commerce. Você teria disponibilidade para uma conversa?',
    date: '2024-01-15T10:30:00',
    status: 'unread'
  },
  {
    id: 2,
    name: 'Carlos Santos',
    email: 'carlos@exemplo.com',
    subject: 'Orçamento para aplicativo',
    message: 'Bom dia! Estou precisando desenvolver um aplicativo mobile para minha empresa. Poderia me enviar um orçamento? O app seria similar ao que você mostrou no seu portfólio.',
    date: '2024-01-14T15:45:00',
    status: 'read'
  },
  {
    id: 3,
    name: 'Ana Costa',
    email: 'ana@exemplo.com',
    subject: 'Parabéns pelo trabalho!',
    message: 'Rafael, parabéns pelo excelente trabalho! Seu portfólio está incrível. Estou começando na área e gostaria de algumas dicas. Seria possível uma mentoria?',
    date: '2024-01-13T09:15:00',
    status: 'replied'
  },
  {
    id: 4,
    name: 'Roberto Lima',
    email: 'roberto@exemplo.com',
    subject: 'Proposta de freelance',
    message: 'Olá! Tenho um projeto urgente e preciso de um desenvolvedor experiente. O prazo é apertado mas o pagamento é bom. Você estaria interessado?',
    date: '2024-01-12T18:20:00',
    status: 'unread'
  }
];

export const MessagesProvider = ({ children }: { children: ReactNode }) => {
  const [messages, setMessages] = useState<Message[]>(initialMessages);

  const updateMessageStatus = (id: number, status: Message['status']) => {
    setMessages(prev => prev.map(msg => 
      msg.id === id ? { ...msg, status } : msg
    ));
  };

  const deleteMessage = (id: number) => {
    setMessages(prev => prev.filter(msg => msg.id !== id));
  };

  const getUnreadCount = () => {
    return messages.filter(msg => msg.status === 'unread').length;
  };

  return (
    <MessagesContext.Provider value={{
      messages,
      updateMessageStatus,
      deleteMessage,
      getUnreadCount
    }}>
      {children}
    </MessagesContext.Provider>
  );
};

export const useMessages = () => {
  const context = useContext(MessagesContext);
  if (context === undefined) {
    throw new Error('useMessages must be used within a MessagesProvider');
  }
  return context;
};