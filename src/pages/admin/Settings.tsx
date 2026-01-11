import { useState } from 'react';
import { Save, Key, Palette, Globe, Shield, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';

const Settings = () => {
  const [settings, setSettings] = useState({
    // Site Settings
    siteTitle: 'Rafael Melinsky - Desenvolvedor Full Stack',
    siteDescription: 'Portfólio de Rafael Melinsky - Desenvolvedor Full Stack especializado em React, Node.js e tecnologias modernas.',
    googleAnalytics: '',
    
    // Security Settings
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    twoFactorEnabled: false,
    
    // Notification Settings
    emailNotifications: true,
    projectUpdates: true,
    messageAlerts: true,
    
    // Theme Settings
    primaryColor: '#3b82f6',
    darkMode: true,
    animationsEnabled: true,
  });

  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = (section: string) => {
    setIsLoading(true);
    
    // Simular salvamento - depois conectar com Supabase
    setTimeout(() => {
      toast({
        title: "Configurações salvas!",
        description: `${section} atualizado com sucesso.`,
      });
      setIsLoading(false);
      
      // Limpar campos de senha após salvar
      if (section === 'Segurança') {
        setSettings({
          ...settings,
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
      }
    }, 1000);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSettings({
      ...settings,
      [e.target.name]: e.target.value
    });
  };

  const handleSwitchChange = (name: string, value: boolean) => {
    setSettings({
      ...settings,
      [name]: value
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Configurações</h1>
        <p className="text-muted-foreground mt-2">
          Gerencie as configurações do seu portfólio e conta
        </p>
      </div>

      {/* Site Settings */}
      <Card className="portfolio-card">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Globe className="mr-2 h-5 w-5" />
            Configurações do Site
          </CardTitle>
          <CardDescription>
            Configurações gerais do seu portfólio
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium">Título do Site</label>
            <Input
              name="siteTitle"
              value={settings.siteTitle}
              onChange={handleInputChange}
              className="mt-1"
            />
          </div>
          
          <div>
            <label className="text-sm font-medium">Descrição do Site</label>
            <Input
              name="siteDescription"
              value={settings.siteDescription}
              onChange={handleInputChange}
              className="mt-1"
            />
          </div>
          
          <div>
            <label className="text-sm font-medium">Google Analytics ID</label>
            <Input
              name="googleAnalytics"
              value={settings.googleAnalytics}
              onChange={handleInputChange}
              placeholder="G-XXXXXXXXXX"
              className="mt-1"
            />
          </div>
          
          <div className="flex justify-end">
            <Button 
              onClick={() => handleSubmit('Site')}
              disabled={isLoading}
            >
              <Save className="mr-2 h-4 w-4" />
              Salvar Configurações
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Security Settings */}
      <Card className="portfolio-card">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Shield className="mr-2 h-5 w-5" />
            Segurança
          </CardTitle>
          <CardDescription>
            Configurações de segurança e senha
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium">Senha Atual</label>
            <Input
              name="currentPassword"
              type="password"
              value={settings.currentPassword}
              onChange={handleInputChange}
              className="mt-1"
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Nova Senha</label>
              <Input
                name="newPassword"
                type="password"
                value={settings.newPassword}
                onChange={handleInputChange}
                className="mt-1"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium">Confirmar Nova Senha</label>
              <Input
                name="confirmPassword"
                type="password"
                value={settings.confirmPassword}
                onChange={handleInputChange}
                className="mt-1"
              />
            </div>
          </div>
          
          <div className="flex items-center justify-between p-4 border border-border rounded-lg">
            <div>
              <h4 className="font-medium">Autenticação de Dois Fatores</h4>
              <p className="text-sm text-muted-foreground">
                Adicione uma camada extra de segurança à sua conta
              </p>
            </div>
            <Switch
              checked={settings.twoFactorEnabled}
              onCheckedChange={(value) => handleSwitchChange('twoFactorEnabled', value)}
            />
          </div>
          
          <div className="flex justify-end">
            <Button 
              onClick={() => handleSubmit('Segurança')}
              disabled={isLoading || !settings.currentPassword}
            >
              <Key className="mr-2 h-4 w-4" />
              Atualizar Senha
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <Card className="portfolio-card">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Bell className="mr-2 h-5 w-5" />
            Notificações
          </CardTitle>
          <CardDescription>
            Gerencie como você quer receber notificações
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 border border-border rounded-lg">
              <div>
                <h4 className="font-medium">Notificações por Email</h4>
                <p className="text-sm text-muted-foreground">
                  Receba notificações importantes por email
                </p>
              </div>
              <Switch
                checked={settings.emailNotifications}
                onCheckedChange={(value) => handleSwitchChange('emailNotifications', value)}
              />
            </div>
            
            <div className="flex items-center justify-between p-3 border border-border rounded-lg">
              <div>
                <h4 className="font-medium">Atualizações de Projetos</h4>
                <p className="text-sm text-muted-foreground">
                  Notificações sobre mudanças nos seus projetos
                </p>
              </div>
              <Switch
                checked={settings.projectUpdates}
                onCheckedChange={(value) => handleSwitchChange('projectUpdates', value)}
              />
            </div>
            
            <div className="flex items-center justify-between p-3 border border-border rounded-lg">
              <div>
                <h4 className="font-medium">Alertas de Mensagens</h4>
                <p className="text-sm text-muted-foreground">
                  Notificações quando receber novas mensagens
                </p>
              </div>
              <Switch
                checked={settings.messageAlerts}
                onCheckedChange={(value) => handleSwitchChange('messageAlerts', value)}
              />
            </div>
          </div>
          
          <div className="flex justify-end">
            <Button 
              onClick={() => handleSubmit('Notificações')}
              disabled={isLoading}
            >
              <Save className="mr-2 h-4 w-4" />
              Salvar Preferências
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Theme Settings */}
      <Card className="portfolio-card">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Palette className="mr-2 h-5 w-5" />
            Aparência
          </CardTitle>
          <CardDescription>
            Personalize a aparência do seu portfólio
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium">Cor Primária</label>
            <div className="flex items-center space-x-3 mt-1">
              <Input
                name="primaryColor"
                type="color"
                value={settings.primaryColor}
                onChange={handleInputChange}
                className="w-16 h-10 p-1"
              />
              <Input
                name="primaryColor"
                value={settings.primaryColor}
                onChange={handleInputChange}
                className="flex-1"
                placeholder="#3b82f6"
              />
            </div>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 border border-border rounded-lg">
              <div>
                <h4 className="font-medium">Tema Escuro</h4>
                <p className="text-sm text-muted-foreground">
                  Use o tema escuro como padrão
                </p>
              </div>
              <Switch
                checked={settings.darkMode}
                onCheckedChange={(value) => handleSwitchChange('darkMode', value)}
              />
            </div>
            
            <div className="flex items-center justify-between p-3 border border-border rounded-lg">
              <div>
                <h4 className="font-medium">Animações</h4>
                <p className="text-sm text-muted-foreground">
                  Ativar animações e transições suaves
                </p>
              </div>
              <Switch
                checked={settings.animationsEnabled}
                onCheckedChange={(value) => handleSwitchChange('animationsEnabled', value)}
              />
            </div>
          </div>
          
          <div className="flex justify-end">
            <Button 
              onClick={() => handleSubmit('Aparência')}
              disabled={isLoading}
            >
              <Palette className="mr-2 h-4 w-4" />
              Salvar Tema
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Settings;