import { api, type Env } from './_lib';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const origin = new URL(request.url).origin;
  const [books, schools] = await Promise.all([
    api<{ slug: string; updated_at: string }[]>(env, 'listings?status=eq.ativo&select=slug,updated_at&order=updated_at.desc&limit=1000'),
    api<{ slug: string; updated_at: string }[]>(env, 'schools?select=slug,updated_at&order=name&limit=1000'),
  ]);
  if (!books || !schools) return new Response('Tente mais tarde', { status: 503, headers: { 'Retry-After': '600' } });
  const row = (path: string, at?: string) => `<url><loc>${origin}${path}</loc>${at ? `<lastmod>${at.slice(0, 10)}</lastmod>` : ''}</url>`;
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/', '/livros', '/listas', '/contato', '/termos', '/privacidade'].map((p) => row(p)).join('')}${schools.map((s) => row(`/listas/${s.slug}`, s.updated_at)).join('')}${books.map((b) => row(`/livro/${b.slug}`, b.updated_at)).join('')}</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
};
