# ReLê

Marketplace de livros escolares usados em Niterói. *Livro bom a gente relê.*

- **Site**: React, TypeScript e Vite, na Cloudflare Pages. As funções em `functions/` montam título, imagem e sitemap de livros e escolas.
- **Dados**: Supabase (Postgres, Auth e Storage), com RLS em todas as tabelas.
- **Sem pagamento**: comprador e vendedor combinam pelo WhatsApp.

| Pasta | Conteúdo |
| --- | --- |
| `src/` | páginas e componentes |
| `functions/` | funções da Cloudflare |
| `supabase/migrations/` | SQL completo: tabelas, regras de acesso e funções |
| `supabase/functions/` | envio dos avisos por e-mail |
| `supabase/seed/` | SQL gerado com escolas e listas |
| `dados/` | fontes das escolas e listas, com link oficial |
| `tests/` | testes de unidade, de permissões do banco e de fluxo no navegador |

## Publicar

Siga [docs/PUBLICACAO.md](docs/PUBLICACAO.md).

## Desenvolver

Com Docker instalado, `npx supabase start` sobe o banco local com as migrações e os dados e mostra a URL e a chave `anon`. Copie `.env.example` para `.env.local`, preencha e rode:

```bash
npm install
```
```bash
npm run dev
```

`npm run dev` não executa as funções da Cloudflare. Para testar com elas, use `npm run preview`.

Os testes usam o banco local, nunca o de produção. Eles precisam de `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` e `MAILPIT_URL` no ambiente e do site em `localhost:5173`:

```bash
npm test
```
```bash
npm run test:e2e
```

## Regras das listas

Só entra o que está em documento oficial, com link, ano letivo e data de conferência. O banco recusa publicar sem isso. O formato está em [dados/LEIAME.md](dados/LEIAME.md).
