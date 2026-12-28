# Publicar o ReLê

Você vai precisar de contas gratuitas no Supabase, na Cloudflare, no Google Cloud e em um serviço de envio de e-mail (Brevo, Resend ou outro com SMTP), e de Node.js 22 ou mais novo no computador.

Comece por `npm install` na pasta do projeto. Siga a ordem abaixo: cada etapa usa dados da anterior.

## 1. Banco de dados (Supabase)

1. Em [supabase.com](https://supabase.com), crie um projeto. Escolha a região São Paulo e guarde a senha do banco.
2. No computador, conecte e aplique o SQL. O `REF` é o código que aparece no endereço do projeto.

```bash
npx supabase login
```
```bash
npx supabase link --project-ref REF
```
```bash
npx supabase db push --remote --include-seed
```

Sem terminal: abra **SQL Editor** e rode, um por vez e nesta ordem, os arquivos de `supabase/migrations/` e depois os de `supabase/seed/`.

Isso cria tabelas, regras de acesso (RLS), o espaço `fotos` no Storage, as escolas e as listas. Não cria usuários nem anúncios.

## 2. Endereços de login

No Supabase, em **Authentication > URL Configuration**:

- **Site URL**: o endereço final, por exemplo `https://releniteroi.pages.dev`
- **Redirect URLs**: `https://releniteroi.pages.dev/**` e `http://localhost:5173/**`

Em **Authentication > Sign In / Providers > Email**, deixe a confirmação de e-mail ligada e a senha mínima em 8 caracteres.

## 3. Envio de e-mail (obrigatório)

Sem SMTP próprio, o Supabase só entrega mensagens para membros da equipe do projeto. Ninguém mais conseguiria confirmar o cadastro nem recuperar a senha.

1. Crie uma conta no serviço de e-mail e valide o remetente ou o domínio.
2. No Supabase, em **Authentication > Emails > SMTP Settings**, preencha servidor, porta, usuário e senha.
3. Em **Templates**, cole os modelos em português de `supabase/templates/`: `confirmacao.html` em *Confirm signup*, `acesso.html` em *Magic link*, `recuperacao.html` em *Reset password* e `troca-email.html` em *Change email address*. Os assuntos estão em `supabase/config.toml`.
4. O limite inicial é de 30 e-mails por hora. Ajuste em **Authentication > Rate Limits** antes de divulgar o site.

## 4. Login com Google

1. No [Google Cloud Console](https://console.cloud.google.com), crie um projeto.
2. Em **Google Auth Platform**, configure nome do aplicativo, e-mail de suporte e público **Externo**. Use só os escopos `openid`, `email` e `profile`.
3. Em **Clients**, crie um cliente do tipo **Web application**:
   - *Authorized JavaScript origins*: `https://releniteroi.pages.dev`
   - *Authorized redirect URIs*: `https://REF.supabase.co/auth/v1/callback`
4. Copie o Client ID e o Client Secret para **Authentication > Sign In / Providers > Google** no Supabase e ative. O segredo fica só ali, nunca no código.
5. No Google, em **Audience**, publique o aplicativo. Enquanto estiver em teste, só entram os e-mails que você cadastrar.

## 5. Variáveis do site

| Variável | Onde encontrar |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase, configurações do projeto, API: URL do projeto |
| `VITE_SUPABASE_ANON_KEY` | mesma página: chave `anon` ou `publishable` |
| `VITE_SITE_URL` | endereço final do site, sem barra no fim |

As três são públicas. Quem protege os dados são as regras do banco. **Nunca** use a chave `service_role` ou `secret` no site nem na Cloudflare.

## 6. Cloudflare Pages

### Pelo GitHub (recomendado: publica sozinho a cada alteração)

1. Envie o projeto para um repositório no GitHub.
2. Na Cloudflare, em **Workers & Pages**, crie um projeto **Pages** ligado ao repositório.
3. Comando de build: `npm run build`. Pasta de saída: `dist`.
4. Em **Settings > Variables and Secrets**, cadastre as três variáveis e publique.

### Pelo computador

1. Copie `.env.example` para `.env.local` e preencha.
2. Crie o projeto e publique:

```bash
npx wrangler pages project create releniteroi --production-branch main
```
```bash
npm run deploy
```

3. Cadastre `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` em **Settings > Variables and Secrets** e rode `npm run deploy` de novo. As páginas de livro e escola usam esses valores no servidor para montar título, imagem e sitemap.

Se `releniteroi.pages.dev` já tiver dono, a Cloudflare dá outro endereço. Troque-o nas etapas 2, 4 e 5 e publique de novo.

## 7. Domínio próprio

1. No projeto da Cloudflare, abra **Custom domains** e adicione o domínio.
2. Para usar o domínio sem prefixo (`relivro.com.br`), os servidores DNS dele precisam apontar para a Cloudflare. Para um subdomínio (`www`), basta um CNAME para `releniteroi.pages.dev`.
3. Atualize o endereço em `VITE_SITE_URL`, em *Site URL* e *Redirect URLs* (Supabase) e em *Authorized JavaScript origins* (Google). Publique de novo.

## 8. Primeiro administrador

Cadastre-se pelo site e confirme o e-mail. Depois, no **SQL Editor**:

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'SEU-EMAIL';
```

Entre de novo no site: aparece **Administração** no menu. Não há como virar administrador pelo site. Em **Ajustes**, informe o e-mail de contato público.

## 9. Conferência antes de divulgar

- [ ] Criar conta com um e-mail de fora da equipe e receber a confirmação
- [ ] Recuperar a senha
- [ ] Entrar com Google
- [ ] Publicar um anúncio com foto pelo celular
- [ ] Com outra conta, abrir o anúncio e tocar em WhatsApp
- [ ] Colar o link do anúncio em uma conversa e ver título e foto
- [ ] Revisar Termos e Privacidade com quem responde legalmente pelo site

## Todo ano: atualizar as listas

1. Em **Administração > Ajustes**, mude o ano letivo de referência. As listas antigas passam a aparecer como do ano anterior, com aviso.
2. Em **Escolas e listas**, abra a escola, crie a lista do novo ano (ou copie a anterior como rascunho) e confira cada item no documento oficial.
3. Informe o link oficial e a data da conferência. Sem os dois, o banco recusa a publicação.

Também dá para atualizar pelos arquivos em `dados/` (veja `dados/LEIAME.md`), gerar o SQL com `npm run seed` e rodar os arquivos novos no SQL Editor.

As famílias podem enviar o link de uma lista pela página da escola. O envio cai em **Sugestões** e só vai ao ar depois de conferido.

## Plano gratuito

O Supabase pausa projetos gratuitos sem uso e limita banco, arquivos e tráfego. As fotos são reduzidas no celular antes do envio para poupar espaço. Faça cópias do banco com `npx supabase db dump --remote --data-only -f copia.sql` e guarde em local privado, porque o arquivo contém dados pessoais.

## E-mail do "Me avise quando aparecer"

Sem esta etapa o aviso aparece só na conta da pessoa. Para mandar também por e-mail:

1. No Brevo, crie uma chave de API (não é a chave SMTP).
2. No Supabase, em Edge Functions, Secrets, crie `BREVO_API_KEY` com a chave e `AVISO_REMETENTE` com o endereço confirmado no Brevo. Nunca no código nem em mensagens.
3. Publique a função `supabase/functions/avisos` com a verificação de JWT ligada.
4. Ligue o envio: `update public.app_settings set alert_email = true;`. Vale para os avisos pedidos daí em diante, porque cada pessoa aceita o e-mail ao pedir.
