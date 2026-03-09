import { useState, useCallback, memo } from "react";
import { motion } from "framer-motion";
import { Mail, MapPin, Phone, Send, Github, Linkedin, Instagram, Settings, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().trim().min(1, "Nome é obrigatório").max(100, "Nome muito longo"),
  email: z.string().trim().email("Email inválido").max(255, "Email muito longo"),
  subject: z.string().trim().min(1, "Assunto é obrigatório").max(200, "Assunto muito longo"),
  message: z.string().trim().min(1, "Mensagem é obrigatória").max(2000, "Mensagem muito longa"),
});

const contactInfo = [
  { icon: Mail, title: "Email", value: "rafaemelinsky@gmail.com", href: "mailto:rafaemelinsky@gmail.com" },
  { icon: Phone, title: "Telefone", value: "+55 11 96853-2434", href: "tel:+5511968532434" },
  { icon: MapPin, title: "Localização", value: "São Paulo, SP", href: "#" },
];

const socialLinks = [
  { icon: Github, href: "https://github.com", label: "GitHub" },
  { icon: Linkedin, href: "https://linkedin.com", label: "LinkedIn" },
  { icon: Instagram, href: "https://www.instagram.com/melinsky_rfa/", label: "Instagram" },
  { icon: Settings, href: "/login", label: "Admin", isAdmin: true },
];

const Contact = memo(() => {
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = contactSchema.safeParse(formData);
    if (!validation.success) {
      toast({ title: "Erro de validação", description: validation.error.errors[0].message, variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.from("contact_messages").insert({
        name: formData.name.trim(), email: formData.email.trim(),
        subject: formData.subject.trim(), message: formData.message.trim(),
      });
      if (error) throw error;
      supabase.functions.invoke("notify-telegram", {
        body: { name: formData.name.trim(), email: formData.email.trim(), subject: formData.subject.trim(), message: formData.message.trim() },
      }).catch((err) => console.error("Telegram notification failed:", err));
      toast({ title: "Mensagem enviada!", description: "Obrigado pelo contato. Retornarei em breve!" });
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (error) {
      toast({ title: "Erro ao enviar", description: "Tente novamente mais tarde.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [formData, toast]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  }, []);

  return (
    <section id="contact" className="py-12 sm:py-20 bg-background">
      <div className="container mx-auto px-5 sm:px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="text-center mb-10 sm:mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 sm:mb-6">
              Entre em <span className="text-primary">Contato</span>
            </h2>
            <div className="w-16 sm:w-20 h-1 bg-primary mx-auto rounded-full mb-4" />
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
              Vamos conversar sobre seu próximo projeto!
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-8 sm:gap-12">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
            <Card className="portfolio-card">
              <CardHeader className="p-4 sm:p-6">
                <CardTitle className="text-xl sm:text-2xl flex items-center">
                  <Send className="mr-2 sm:mr-3 h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  Envie uma Mensagem
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 sm:px-6 sm:pb-6">
                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
                  <Input type="text" name="name" placeholder="Seu nome" value={formData.name} onChange={handleInputChange} required maxLength={100} className="bg-secondary/50 border-border focus:border-primary" />
                  <Input type="email" name="email" placeholder="Seu email" value={formData.email} onChange={handleInputChange} required maxLength={255} className="bg-secondary/50 border-border focus:border-primary" />
                  <Input type="text" name="subject" placeholder="Assunto" value={formData.subject} onChange={handleInputChange} required maxLength={200} className="bg-secondary/50 border-border focus:border-primary" />
                  <Textarea name="message" placeholder="Sua mensagem" value={formData.message} onChange={handleInputChange} required maxLength={2000} rows={4} className="bg-secondary/50 border-border focus:border-primary resize-none" />
                  <Button type="submit" className="w-full glow-primary hover:scale-105 transition-all duration-300" size="lg" disabled={loading}>
                    {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                    {loading ? "Enviando..." : "Enviar Mensagem"}
                  </Button>
                </form>
              </CardContent>
            </Card>
            </motion.div>

            <motion.div
              className="space-y-6 sm:space-y-8"
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <div>
                <h3 className="text-xl sm:text-2xl font-semibold mb-4 sm:mb-6">Informações de Contato</h3>
                <div className="space-y-3 sm:space-y-4">
                  {contactInfo.map((item) => {
                    const IconComponent = item.icon;
                    return (
                      <a key={item.title} href={item.href} className="flex items-center space-x-3 sm:space-x-4 p-3 sm:p-4 rounded-lg bg-secondary/20 hover:bg-secondary/40 transition-colors group">
                        <div className="p-2.5 sm:p-3 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors">
                          <IconComponent className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-sm sm:text-base">{item.title}</h4>
                          <p className="text-muted-foreground text-sm">{item.value}</p>
                        </div>
                      </a>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xl sm:text-2xl font-semibold mb-4 sm:mb-6">Redes Sociais</h3>
                <div className="flex space-x-3 sm:space-x-4">
                  {socialLinks.map((social) => {
                    const IconComponent = social.icon;
                    return (
                      <a key={social.label} href={social.href} target={social.isAdmin ? "_self" : "_blank"} rel={social.isAdmin ? undefined : "noopener noreferrer"}
                        className={`p-2.5 sm:p-3 bg-secondary/20 rounded-lg hover:bg-primary/10 hover:text-primary transition-all duration-300 hover:scale-110 ${social.isAdmin ? "opacity-60 hover:opacity-100" : ""}`}
                        aria-label={social.label}>
                        <IconComponent className="h-5 w-5 sm:h-6 sm:w-6" />
                      </a>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
});

Contact.displayName = 'Contact';

export default Contact;
