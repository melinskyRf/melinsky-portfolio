import { useState } from 'react';
import { Camera, Save, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import profileAvatar from '@/assets/profile-avatar.jpg';

const Profile = () => {
  const [profileData, setProfileData] = useState({
    name: 'Rafael Melinsky',
    profession: 'Desenvolvedor Full Stack',
    email: 'rafael@exemplo.com',
    phone: '+55 (11) 99999-9999',
    location: 'São Paulo, SP',
    bio: 'Desenvolvedor full stack com mais de 3 anos de experiência criando aplicações web e mobile modernas. Tenho paixão por transformar ideias complexas em soluções simples e elegantes.',
    github: 'https://github.com',
    linkedin: 'https://linkedin.com',
    instagram: 'https://instagram.com',
    avatar: profileAvatar
  });

  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simular salvamento - depois conectar com Supabase
    setTimeout(() => {
      toast({
        title: "Perfil atualizado!",
        description: "Suas informações foram salvas com sucesso.",
      });
      setIsLoading(false);
    }, 1000);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value
    });
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setProfileData({
          ...profileData,
          avatar: e.target?.result as string
        });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Perfil</h1>
        <p className="text-muted-foreground mt-2">
          Gerencie suas informações pessoais e profissionais
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Avatar Section */}
        <Card className="portfolio-card">
          <CardHeader>
            <CardTitle>Foto de Perfil</CardTitle>
            <CardDescription>
              Sua foto será exibida na seção principal do portfólio
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-6">
              <div className="relative">
                <img 
                  src={profileData.avatar} 
                  alt="Avatar" 
                  className="w-24 h-24 rounded-full object-cover border-4 border-primary/20"
                />
                <label 
                  htmlFor="avatar-upload"
                  className="absolute bottom-0 right-0 w-8 h-8 bg-primary rounded-full flex items-center justify-center cursor-pointer hover:bg-primary/80 transition-colors"
                >
                  <Camera className="h-4 w-4 text-primary-foreground" />
                </label>
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </div>
              
              <div>
                <h3 className="font-semibold">{profileData.name}</h3>
                <p className="text-sm text-muted-foreground">{profileData.profession}</p>
                <Button variant="outline" size="sm" className="mt-2">
                  <Upload className="mr-2 h-4 w-4" />
                  Trocar foto
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Personal Info */}
        <Card className="portfolio-card">
          <CardHeader>
            <CardTitle>Informações Pessoais</CardTitle>
            <CardDescription>
              Dados básicos que aparecerão no seu portfólio
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Nome Completo</label>
                <Input
                  name="name"
                  value={profileData.name}
                  onChange={handleInputChange}
                  className="mt-1"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium">Profissão</label>
                <Input
                  name="profession"
                  value={profileData.profession}
                  onChange={handleInputChange}
                  className="mt-1"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium">Email</label>
                <Input
                  name="email"
                  type="email"
                  value={profileData.email}
                  onChange={handleInputChange}
                  className="mt-1"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium">Telefone</label>
                <Input
                  name="phone"
                  value={profileData.phone}
                  onChange={handleInputChange}
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium">Localização</label>
              <Input
                name="location"
                value={profileData.location}
                onChange={handleInputChange}
                className="mt-1"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Biografia</label>
              <Textarea
                name="bio"
                value={profileData.bio}
                onChange={handleInputChange}
                rows={4}
                className="mt-1"
                placeholder="Conte um pouco sobre você e sua experiência..."
              />
            </div>
          </CardContent>
        </Card>

        {/* Social Links */}
        <Card className="portfolio-card">
          <CardHeader>
            <CardTitle>Redes Sociais</CardTitle>
            <CardDescription>
              Links para suas redes sociais e portfólios online
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">GitHub</label>
              <Input
                name="github"
                value={profileData.github}
                onChange={handleInputChange}
                className="mt-1"
                placeholder="https://github.com/seuusuario"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium">LinkedIn</label>
              <Input
                name="linkedin"
                value={profileData.linkedin}
                onChange={handleInputChange}
                className="mt-1"
                placeholder="https://linkedin.com/in/seuusuario"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium">Instagram</label>
              <Input
                name="instagram"
                value={profileData.instagram}
                onChange={handleInputChange}
                className="mt-1"
                placeholder="https://instagram.com/seuusuario"
              />
            </div>
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button 
            type="submit" 
            size="lg"
            disabled={isLoading}
            className="px-8"
          >
            <Save className="mr-2 h-4 w-4" />
            {isLoading ? 'Salvando...' : 'Salvar Alterações'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default Profile;