import { memo } from 'react';
import { motion } from 'framer-motion';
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
    <section id="about" className="py-12 sm:py-20 bg-background">
      <div className="container mx-auto px-5 sm:px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            className="text-center mb-10 sm:mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 sm:mb-6">
              Sobre <span className="text-primary">Mim</span>
            </h2>
            <div className="w-16 sm:w-20 h-1 bg-primary mx-auto rounded-full" />
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 sm:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <h3 className="text-xl sm:text-2xl font-semibold mb-4 sm:mb-6 text-primary">
                Desenvolvedor Apaixonado por Tecnologia
              </h3>
              
              <div className="space-y-3 sm:space-y-4 text-muted-foreground leading-relaxed text-sm sm:text-base">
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
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <h3 className="text-xl sm:text-2xl font-semibold mb-4 sm:mb-6">Principais Habilidades</h3>
              
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {skills.map((skill) => {
                  const IconComponent = skill.icon;
                  return (
                    <div 
                      key={skill.name}
                      className="skill-pill p-3 sm:p-4 rounded-lg flex items-center space-x-2 sm:space-x-3 hover:scale-105 transition-all duration-300"
                    >
                      <IconComponent className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
                      <span className="font-medium text-sm sm:text-base">{skill.name}</span>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
});

About.displayName = 'About';

export default About;
