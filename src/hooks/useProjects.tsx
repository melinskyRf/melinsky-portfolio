import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useToast } from './use-toast';

export interface Project {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  project_url: string | null;
  technologies: string[] | null;
  category: string | null;
  featured: boolean | null;
  status: string | null;
  recent_until: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProjectFormData {
  title: string;
  description: string;
  image_url: string;
  project_url: string;
  github_url?: string;
  technologies: string;
  category: string;
  featured: boolean;
  status: 'draft' | 'published';
  recent_duration?: string;
}

export const useProjects = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProjects(data || []);
    } catch (error: any) {
      console.error('Error fetching projects:', error);
      toast({
        title: 'Erro ao carregar projetos',
        description: error.message,
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const createProject = async (formData: ProjectFormData) => {
    if (!user) {
      toast({
        title: 'Erro',
        description: 'Você precisa estar logado para criar projetos.',
        variant: 'destructive'
      });
      return null;
    }

    try {
      const technologies = formData.technologies
        .split(',')
        .map(t => t.trim())
        .filter(t => t.length > 0);

      const recent_until = formData.recent_duration
        ? new Date(Date.now() + parseInt(formData.recent_duration) * 86400000).toISOString()
        : null;

      const { data, error } = await supabase
        .from('projects')
        .insert({
          user_id: user.id,
          title: formData.title,
          description: formData.description,
          image_url: formData.image_url || null,
          project_url: formData.project_url || null,
          technologies,
          category: formData.category || null,
          featured: formData.featured,
          status: formData.status,
          recent_until
        } as any)
        .select()
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new Error('Erro ao criar projeto.');

      setProjects(prev => [data, ...prev]);
      toast({
        title: 'Projeto criado!',
        description: 'Novo projeto adicionado ao portfólio.'
      });
      return data;
    } catch (error: any) {
      console.error('Error creating project:', error);
      toast({
        title: 'Erro ao criar projeto',
        description: error.message,
        variant: 'destructive'
      });
      return null;
    }
  };

  const updateProject = async (id: string, formData: Partial<ProjectFormData>) => {
    try {
      const updateData: any = { ...formData };
      
      if (formData.technologies) {
        updateData.technologies = formData.technologies
          .split(',')
          .map(t => t.trim())
          .filter(t => t.length > 0);
      }

      if (formData.recent_duration !== undefined) {
        updateData.recent_until = formData.recent_duration
          ? new Date(Date.now() + parseInt(formData.recent_duration) * 86400000).toISOString()
          : null;
      }

      delete updateData.github_url;
      delete updateData.recent_duration;

      const { data, error } = await supabase
        .from('projects')
        .update(updateData)
        .eq('id', id)
        .select()
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new Error('Projeto não encontrado ou sem permissão.');

      setProjects(prev => prev.map(p => p.id === id ? data : p));
      toast({
        title: 'Projeto atualizado!',
        description: 'As alterações foram salvas com sucesso.'
      });
      return data;
    } catch (error: any) {
      console.error('Error updating project:', error);
      toast({
        title: 'Erro ao atualizar projeto',
        description: error.message,
        variant: 'destructive'
      });
      return null;
    }
  };

  const deleteProject = async (id: string) => {
    try {
      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setProjects(prev => prev.filter(p => p.id !== id));
      toast({
        title: 'Projeto removido',
        description: 'O projeto foi removido do portfólio.',
        variant: 'destructive'
      });
      return true;
    } catch (error: any) {
      console.error('Error deleting project:', error);
      toast({
        title: 'Erro ao remover projeto',
        description: error.message,
        variant: 'destructive'
      });
      return false;
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  return {
    projects,
    loading,
    fetchProjects,
    createProject,
    updateProject,
    deleteProject
  };
};
