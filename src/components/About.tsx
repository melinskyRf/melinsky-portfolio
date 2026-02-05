import { memo } from 'react';
import { Code, Palette, Zap, Globe, Database, Smartphone } from 'lucide-react';

const skills = [
  { name: 'React', icon: Code },
  { name: 'Node.js', icon: Database },
  { name: 'TypeScript', icon: Code },
  { name: 'UI/UX Design', icon: Palette },
  { name: 'Mobile Dev', icon: Smartphone },
  { name: 'Web APIs', icon: Globe },
  { name: 'Performance', icon: Zap },
  { name: 'Next.js', icon: Code },
];

const About = memo(() => {
  return (
    <section id="about" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16 fade-in">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Sobre <span className="text-primary">Mim</span>
            </h2>
            <div className="w-20 h-1 bg-primary mx-auto rounded-full" />
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* About Text */}
            <div className="fade-in">
              <h3 className="text-2xl font-semibold mb-6 text-primary">
                Desenvolvedor Apaixonado por Tecnologia
              </h3>
              
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                <p>
                  Olá! Sou um desenvolvedor full stack com mais de 3 anos de experiência 
                  criando aplicações web e mobile modernas. Tenho paixão por transformar 
                  ideias complexas em soluções simples e elegantes.
                </p>
                
                <p>
                  Especializo-me em React, Node.js e TypeScript, sempre buscando as 
                  melhores práticas e tecnologias mais recentes para entregar produtos 
                  de alta qualidade.
                </p>

                <p>
                  Quando não estou codificando, gosto de estudar novas tecnologias, 
                  contribuir com projetos open source e compartilhar conhecimento 
                  com a comunidade.
                </p>
              </div>
            </div>

            {/* Skills Grid */}
            <div className="fade-in">
              <h3 className="text-2xl font-semibold mb-6">Principais Habilidades</h3>
              
              <div className="grid grid-cols-2 gap-4">
                {skills.map((skill) => {
                  const IconComponent = skill.icon;
                  return (
                    <div 
                      key={skill.name}
                      className="skill-pill p-4 rounded-lg flex items-center space-x-3 hover:scale-105 transition-all duration-300"
                    >
                      <IconComponent className="h-5 w-5 text-primary" />
                      <span className="font-medium">{skill.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});

About.displayName = 'About';

export default About;
