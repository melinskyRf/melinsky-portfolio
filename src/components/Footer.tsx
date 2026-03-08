import { memo, useCallback } from 'react';
import { Heart, Github, Linkedin, Instagram } from 'lucide-react';

const socialLinks = [
  { icon: Github, href: 'https://github.com', label: 'GitHub' },
  { icon: Linkedin, href: 'https://linkedin.com', label: 'LinkedIn' },
  { icon: Instagram, href: 'https://instagram.com', label: 'Instagram' },
];

const navLinks = [
  { href: '#home', label: 'Home' },
  { href: '#about', label: 'Sobre' },
  { href: '#projects', label: 'Projetos' },
  { href: '#contact', label: 'Contato' },
];

const Footer = memo(() => {
  const currentYear = new Date().getFullYear();

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const scrollToSection = useCallback((href: string) => {
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <footer className="bg-secondary/40 border-t border-border">
      <div className="container mx-auto px-5 sm:px-4 py-8 sm:py-12">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 mb-8">
            <div className="text-center sm:text-left">
              <div className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">
                <span className="text-primary">{'<'}</span>
                Rafael Melinsky
                <span className="text-primary">{'/>'}</span>
              </div>
              <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
                Desenvolvedor Full Stack especializado em criar experiências 
                digitais modernas e funcionais.
              </p>
            </div>

            <div className="text-center sm:text-left">
              <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Links Rápidos</h3>
              <nav className="space-y-2">
                {navLinks.map((link) => (
                  <button key={link.href} onClick={() => scrollToSection(link.href)} className="block mx-auto sm:mx-0 text-sm sm:text-base text-muted-foreground hover:text-primary transition-colors">
                    {link.label}
                  </button>
                ))}
              </nav>
            </div>

            <div className="text-center sm:text-left sm:col-span-2 md:col-span-1">
              <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Redes Sociais</h3>
              <div className="flex justify-center sm:justify-start space-x-4">
                {socialLinks.map((social) => {
                  const IconComponent = social.icon;
                  return (
                    <a key={social.label} href={social.href} target="_blank" rel="noopener noreferrer"
                      className="p-2 bg-secondary/50 rounded-lg hover:bg-primary/10 hover:text-primary transition-all duration-300 hover:scale-110"
                      aria-label={social.label}>
                      <IconComponent className="h-5 w-5" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-6 sm:pt-8 border-t border-border">
            <div className="flex flex-col md:flex-row justify-between items-center space-y-3 md:space-y-0">
              <div className="flex items-center space-x-2 text-muted-foreground text-sm">
                <span>© {currentYear} Feito com</span>
                <Heart className="h-4 w-4 text-red-500 fill-current" />
                <span>por Rafael Melinsky</span>
              </div>
              <button onClick={scrollToTop} className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center space-x-2 group">
                <span>Voltar ao topo</span>
                <div className="w-6 h-6 border border-muted-foreground rounded-full flex items-center justify-center group-hover:border-primary transition-colors">
                  <div className="w-2 h-2 border-t border-r border-muted-foreground rotate-[-45deg] group-hover:border-primary transition-colors" />
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
});

Footer.displayName = 'Footer';

export default Footer;
