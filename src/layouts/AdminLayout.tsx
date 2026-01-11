import { useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import AdminSidebar from '@/components/AdminSidebar';
import { MessagesProvider } from '@/contexts/MessagesContext';

const AdminLayout = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Verificar se está autenticado - depois conectar com Supabase
    const isAuthenticated = localStorage.getItem('isAuthenticated');
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [navigate]);

  return (
    <MessagesProvider>
      <div className="flex h-screen bg-background">
        <AdminSidebar />
        <main className="flex-1 overflow-y-auto">
          <div className="container mx-auto p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </MessagesProvider>
  );
};

export default AdminLayout;