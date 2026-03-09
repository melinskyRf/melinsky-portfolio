import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, User, FolderOpen, Mail, Settings, LogOut, Home, Megaphone, Menu, X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { useIsMobile } from '@/hooks/use-mobile';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

const AdminSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { signOut, user } = useAuth();
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);

  const menuItems = [
    { path: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/admin/profile', label: 'Perfil', icon: User },
    { path: '/admin/projects', label: 'Projetos', icon: FolderOpen },
    { path: '/admin/messages', label: 'Mensagens', icon: Mail },
    { path: '/admin/announcements', label: 'Avisos', icon: Megaphone },
    { path: '/admin/settings', label: 'Configurações', icon: Settings },
  ];

  const handleLogout = async () => {
    await signOut();
    toast({ title: "Logout realizado", description: "Você foi desconectado com sucesso." });
    navigate('/auth');
  };

  const userName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Usuário';
  const userInitials = userName.slice(0, 2).toUpperCase();

  const isActive = (path: string) => {
    if (path === '/admin') return location.pathname === '/admin';
    return location.pathname.startsWith(path);
  };

  const handleNavigate = (path: string) => {
    navigate(path);
    setOpen(false);
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 sm:p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">{userInitials}</span>
          </div>
          <div className="min-w-0">
            <h2 className="font-semibold text-sm sm:text-base">Painel Admin</h2>
            <p className="text-xs sm:text-sm text-muted-foreground truncate">{userName}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 sm:p-4 space-y-1.5">
        {menuItems.map((item) => (
          <Button
            key={item.path}
            variant={isActive(item.path) ? "default" : "ghost"}
            className={`w-full justify-start text-sm ${
              isActive(item.path) 
                ? 'bg-primary text-primary-foreground' 
                : 'text-muted-foreground hover:text-foreground'
            }`}
            onClick={() => handleNavigate(item.path)}
          >
            <item.icon className="mr-3 h-4 w-4" />
            {item.label}
          </Button>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-3 sm:p-4 border-t border-border space-y-1.5">
        <Button variant="ghost" className="w-full justify-start text-sm text-muted-foreground hover:text-foreground" onClick={() => handleNavigate('/')}>
          <Home className="mr-3 h-4 w-4" />
          Ver Site
        </Button>
        <Button variant="ghost" className="w-full justify-start text-sm text-muted-foreground hover:text-foreground" onClick={handleLogout}>
          <LogOut className="mr-3 h-4 w-4" />
          Sair
        </Button>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <>
        {/* Mobile top bar */}
        <div className="fixed top-0 left-0 right-0 z-50 h-14 bg-card/95 backdrop-blur-md border-b border-border flex items-center justify-between px-4">
          <div className="flex items-center space-x-2">
            <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-xs">{userInitials}</span>
            </div>
            <span className="font-semibold text-sm">Admin</span>
          </div>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-9">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[280px] p-0">
              <SidebarContent />
            </SheetContent>
          </Sheet>
        </div>
        {/* Spacer for fixed top bar */}
        <div className="h-14 flex-shrink-0" />
      </>
    );
  }

  return (
    <div className="w-64 h-screen bg-card border-r border-border flex-shrink-0">
      <SidebarContent />
    </div>
  );
};

export default AdminSidebar;
