import { memo, useCallback, Suspense, useState, useEffect } from 'react';
import { ArrowDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';
import { supabase } from '@/integrations/supabase/client';

// Spline viewer only for desktop - too heavy for mobile
const SplineViewer = memo(() => (
  <div className="absolute inset-0 w-full h-full">
    <spline-viewer 
      url="https://prod.spline.design/j6DkxJ2mKyUlDpr8/scene.splinecode" 
      style={{ width: '100%', height: '100%' }}
    />
  </div>
));

SplineViewer.displayName = 'SplineViewer';

// Lightweight gradient background for mobile
const MobileBackground = memo(() => (
  <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-background">
    <div className="absolute inset-0 opacity-30">
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/20 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-primary/10 rounded-full blur-2xl" />
    </div>
  </div>
));

MobileBackground.displayName = 'MobileBackground';

const Hero = memo(() => {
  const isMobile = useIsMobile();
  const [avatarUrl, setAvatarUrl] = useState('/lovable-uploads/c4104cf3-b4fb-44e5-8c61-018d2c94ff14.png');

  useEffect(() => {
    const fetchAvatar = async () => {
      const { data } = await supabase
        .from('profiles')
        .select('avatar_url')
        .limit(1)
        .maybeSingle();
      if (data?.avatar_url) {
        setAvatarUrl(data.avatar_url);
      }
    };
    fetchAvatar();
  }, []);
  
  const scrollToSection = useCallback((selector: string) => {
    const element = document.querySelector(selector);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  return (
    <section id="home" className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* Spline 3D Background only on desktop - Mobile gets lightweight gradient */}
      {isMobile ? (
        <MobileBackground />
      ) : (
        <Suspense fallback={<div className="absolute inset-0 bg-background" />}>
          <SplineViewer />
        </Suspense>
      )}
      
      {/* Dark overlay for better text readability */}
      <div className="absolute inset-0 bg-background/20 backdrop-blur-[1px]" />
      
      <div className="container mx-auto px-4 text-center relative z-10">
        <div className="max-w-4xl mx-auto fade-in">
          {/* Profile Image */}
          <div className="mb-8">
            <div className="w-32 h-32 mx-auto rounded-full overflow-hidden border-4 border-primary/20 glow-subtle">
              <img 
                alt="Rafael Melinsky" 
                className="w-full h-full object-cover" 
                src="/lovable-uploads/c4104cf3-b4fb-44e5-8c61-018d2c94ff14.png"
                loading="eager"
                fetchPriority="high"
                width={128}
                height={128}
              />
            </div>
          </div>

          {/* Main Content */}
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
            Rafael Melinsky
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Desenvolvedor Full Stack
          </p>
          
          <p className="text-lg text-muted-foreground mb-12 max-w-3xl mx-auto leading-relaxed">
            Transformo ideias em experiências digitais incríveis. Especializado em React, Node.js e design moderno.
          </p>

          {/* CTA Button */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              size="lg" 
              className="px-8 py-6 text-lg glow-primary hover:scale-105 transition-all duration-300" 
              onClick={() => scrollToSection('#projects')}
            >
              Ver Portfólio
              <ArrowDown className="ml-2 h-5 w-5" />
            </Button>
            
            <Button 
              variant="outline" 
              size="lg" 
              className="px-8 py-6 text-lg border-primary/20 hover:border-primary hover:bg-primary/10 transition-all duration-300" 
              onClick={() => scrollToSection('#contact')}
            >
              Entre em Contato
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
});

Hero.displayName = 'Hero';

export default Hero;
