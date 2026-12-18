# Rafael Melinsky · Portfólio PWA

Portfólio instalável com vitrine de projetos, autenticação, anúncios e notificações.

## Como explorar

Explore os projetos, acesse a área de conta e confira o convite de notificações. O painel administrativo depende das permissões configuradas no Supabase.

## Desenvolvimento local

O projeto usa React, TypeScript e Vite. Use Node.js 22.13+ e npm. Na raiz do repositório, execute

```sh
npm ci --legacy-peer-deps
cp .env.example .env
```

Preencha o arquivo local conforme o [modelo](.env.example). Mantenha chaves privadas no servidor. Variáveis com prefixo `VITE_` ficam visíveis no navegador.

Inicie com `npm run dev` e abra o endereço indicado pelo terminal.

## Onde alterar

- [Estrutura da aplicação](src/App.tsx)
- [`src/components/PushNotificationPrompt.tsx`](src/components/PushNotificationPrompt.tsx)
- [Dependências e comandos](package.json)

Aplique as migrações de supabase/migrations em um ambiente de teste. As funções de push e Telegram usam segredos no servidor. Configure TELEGRAM_BOT_TOKEN e TELEGRAM_CHAT_ID apenas na função de avisos. Teste a instalação em HTTPS.

## Validação e publicação

Use `npm run lint` para verificar o código. Gere a versão de produção com `npm run build`. Publique o conteúdo de `dist/`. Configure o servidor para devolver `index.html` ao abrir uma rota do aplicativo diretamente.
