// Pages Functions: colocam título, descrição e imagem no HTML para buscadores e para a prévia do WhatsApp.
export interface Env { VITE_SUPABASE_URL: string; VITE_SUPABASE_ANON_KEY: string; ASSETS: Fetcher }

export async function api<T>(env: Env, path: string): Promise<T | null> {
  try {
    const r = await fetch(`${env.VITE_SUPABASE_URL}/rest/v1/${path}`, { headers: { apikey: env.VITE_SUPABASE_ANON_KEY }, signal: AbortSignal.timeout(3000) });
    return r.ok ? ((await r.json()) as T) : null;
  } catch { return null; }
}

export interface Page { title: string; description: string; image?: string; jsonLd?: object }
export async function withMeta(ctx: { request: Request; env: Env }, page: Page | null, found: boolean): Promise<Response> {
  const url = new URL(ctx.request.url);
  const shell = await ctx.env.ASSETS.fetch(new URL('/', url));
  const base = new Response(shell.body, { status: found ? 200 : 404, headers: shell.headers });
  base.headers.set('Cache-Control', found ? 'public, max-age=0, s-maxage=60' : 'no-store');
  base.headers.delete('ETag');
  if (!page) return base;
  const set = (v: string) => ({ element(e: Element) { e.setAttribute('content', v); } });
  let rw = new HTMLRewriter()
    .on('title', { element(e) { e.setInnerContent(page.title); } })
    .on('meta[name="description"]', set(page.description)).on('meta[property="og:title"]', set(page.title)).on('meta[property="og:description"]', set(page.description))
    .on('head', { element(e) {
      const href = (url.origin + url.pathname).replace(/[&"<>]/g, encodeURIComponent);
      e.append(`<link rel="canonical" href="${href}"><meta property="og:url" content="${href}">`, { html: true });
      if (page.jsonLd) e.append(`<script type="application/ld+json">${JSON.stringify(page.jsonLd).replace(/</g, '\\u003c')}</script>`, { html: true });
    } });
  if (page.image) rw = rw.on('meta[property="og:image"]', set(page.image));
  return rw.transform(base);
}
