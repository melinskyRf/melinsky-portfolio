import { memo, useCallback, Suspense, useState, useEffect } from 'react';
import { ArrowDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';
import { supabase } from '@/integrations/supabase/client';
import ParticlesBackground from '@/components/ParticlesBackground';

const SplineViewer = memo(() => (
  <div className="absolute inset-0 w-full h-full">
    <spline-viewer 
      url="https://prod.spline.design/j6DkxJ2mKyUlDpr8/scene.splinecode" 
      style={{ width: '100%', height: '100%' }}
    />
  </div>
));
SplineViewer.displayName = 'SplineViewer';

const MobileBackground = memo(() => (
  <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-background">
    <div className="absolute inset-0 opacity-30">
      <div className="absolute top-1/4 left-1/4 w-40 h-40 sm:w-64 sm:h-64 bg-primary/20 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-32 h-32 sm:w-48 sm:h-48 bg-primary/10 rounded-full blur-2xl" />
    </div>
  </div>
));
MobileBackground.displayName = 'MobileBackground';

const Hero = memo(() => {
  const isMobile = useIsMobile();
  const [avatarUrl, setAvatarUrl] = useState('/lovable-uploads/c4104cf3-b4fb-44e5-8c61-018d2c94ff14.png');
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    const fetchAvatar = async () => {
      const { data } = await supabase
        .from('public_profiles' as any)
        .select('avatar_url')
        .limit(1)
        .maybeSingle();
      const row = data as any;
      if (row?.avatar_url) {
        setAvatarUrl(row.avatar_url);
      }
    };
    fetchAvatar();
  }, []);

  // 3 second delay before showing content
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowContent(true);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);
  
  const scrollToSection = useCallback((selector: string) => {
    const element = document.querySelector(selector);
    if (element) {
      const offset = 80;
      const top = element.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  }, []);

  return (
    <section id="home" className="min-h-[100svh] flex items-center justify-center relative overflow-hidden">
      {isMobile ? (
        <MobileBackground />
      ) : (
        <Suspense fallback={<div className="absolute inset-0 bg-background" />}>
          <SplineViewer />
        </Suspense>
      )}
      
      <ParticlesBackground />
      <div className="absolute inset-0 bg-background/20 backdrop-blur-[1px] z-[1]" />
      
      <div 
        className={`container mx-auto px-5 sm:px-4 text-center relative z-10 transition-all duration-1000 ease-out ${
          showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8 pointer-events-none'
        }`}
      >
        <div className="max-w-4xl mx-auto">
          {/* Profile Image */}
          <div className="mb-6 sm:mb-8">
            <div className="w-24 h-24 sm:w-32 sm:h-32 mx-auto rounded-full overflow-hidden border-4 border-primary/20 glow-subtle">
              <img 
                alt="Rafael Melinsky" 
                className="w-full h-full object-cover" 
                src={avatarUrl}
                loading="eager"
                fetchPriority="high"
                width={128}
                height={128}
              />
            </div>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-7xl font-bold mb-4 sm:mb-6 bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent leading-tight">
            Rafael Melinsky
          </h1>
          
          <p className="text-lg sm:text-xl md:text-2xl text-muted-foreground mb-4 sm:mb-8 max-w-2xl mx-auto">
            Desenvolvedor Full Stack
          </p>
          
          <p className="text-base sm:text-lg text-muted-foreground mb-8 sm:mb-12 max-w-3xl mx-auto leading-relaxed px-2">
            Transformo ideias em experiências digitais incríveis. Especializado em React, Node.js e design moderno.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center px-4 sm:px-0">
            <Button 
              size="lg" 
              className="w-full sm:w-auto px-8 py-5 sm:py-6 text-base sm:text-lg glow-primary hover:scale-105 transition-all duration-300" 
              onClick={() => scrollToSection('#about')}
            >
              Ver Portfólio
              <ArrowDown className="ml-2 h-4 w-4 sm:h-5 sm:w-5" />
            </Button>
            
            <Button 
              variant="outline" 
              size="lg" 
              className="w-full sm:w-auto px-8 py-5 sm:py-6 text-base sm:text-lg border-primary/20 hover:border-primary hover:bg-primary/10 transition-all duration-300" 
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
