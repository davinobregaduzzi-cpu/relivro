// Identifica um livro pelo ISBN em fontes públicas e gratuitas, sem chave:
// BrasilAPI (Câmara Brasileira do Livro e Mercado Editorial), Open Library e Google Livros (só a capa).
// As capas de didáticos vêm da busca pública de livrarias, que as outras bases quase não cobrem.
import { isbn13 } from '../src/lib/format';

export interface Found { title: string; author: string; publisher: string; subjects: string[]; covers: string[] }
type Raw = Partial<Found> | null;
const FAIL = Symbol('falha');

const get = (url: string, type: string) => fetch(url, {
  headers: { Accept: type, 'User-Agent': 'Mozilla/5.0 (compatible; livros-usados)' }, signal: AbortSignal.timeout(6000),
  cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': 604800, '404': 86400, '500-599': 0 } },
} as RequestInit);

const SMALL = new Set(['a', 'o', 'as', 'os', 'e', 'de', 'da', 'do', 'das', 'dos', 'em', 'no', 'na', 'para', 'com', 'por', 'um', 'uma']);
/** As bases às vezes trazem tudo em maiúsculas. */
export function tidy(s: unknown): string {
  const t = typeof s === 'string' ? s.replace(/\s+/g, ' ').trim() : '';
  if (t.length < 5 || t !== t.toUpperCase() || !/[A-ZÀ-Ý]{3}/.test(t)) return t;
  return t.toLowerCase().split(' ').map((w, i) => (i && SMALL.has(w) ? w : w.replace(/^[^\p{L}]*\p{L}/u, (c) => c.toUpperCase()))).join(' ');
}
/** "Assis, Machado de" vira "Machado de Assis". */
const person = (s: unknown) => { const t = tidy(s), m = /^([^,]+), ([^,]+)$/.exec(t); return m ? `${m[2]} ${m[1]}` : t; };
const house = (s: unknown) => tidy(s).replace(/[*\s]+$/, '').replace(/[\s,]+(ltda|s[./]?a|eireli|epp|me)\.?$/i, '').trim();
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const names = (v: unknown[]) => [...new Set(v.map(person).filter(Boolean))].slice(0, 4).join('; ');
const full = (t: unknown, sub: unknown) => { const a = tidy(t), b = tidy(sub); return a && b && !a.toLowerCase().includes(b.toLowerCase()) ? `${a}: ${b}` : a; };

export const fromBrasil = (d: any): Raw => ({ title: full(d?.title, d?.subtitle), author: names(list(d?.authors)), publisher: house(d?.publisher), subjects: list(d?.subjects).map(String), covers: d?.cover_url ? [String(d.cover_url)] : [] });
export function fromOpenLibrary(d: any): Raw {
  const b = Object.values(d ?? {})[0] as any;
  return b ? { title: full(b.title, b.subtitle), author: names(list(b.authors).map((a: any) => a?.name)), publisher: house((list(b.publishers)[0] as any)?.name), subjects: list(b.subjects).map((s: any) => String(s?.name ?? '')), covers: b.cover?.large ? [String(b.cover.large)] : [] } : null;
}
/** A resposta é um script: var _GBSBookInfo = {"ISBN:…":{…}}; */
export function fromGoogle(text: string): Raw {
  const url = /"thumbnail_url":"([^"]+)"/.exec(text)?.[1];
  return url ? { covers: [(JSON.parse(`"${url}"`) as string).replace(/^http:/, 'https:').replace(/&edge=curl/, '').replace(/zoom=\d/, 'zoom=1') + '&fife=w600'] } : null;
}

/** Vitrine de livrarias (VTEX). Só vale o item com exatamente este ISBN, para não pegar kits nem outra edição. */
export function fromStore(d: any, isbn: string): Raw {
  for (const p of list(d) as any[]) {
    const it = (list(p?.items) as any[]).find((x) => String(x?.ean) === isbn);
    if (it) return { title: tidy(p.productName), covers: list(it.images).map((x: any) => String(x?.imageUrl ?? '')).filter(Boolean).slice(0, 1) };
  }
  return null;
}
const STORES = ['www.martinsfontespaulista.com.br', 'www.livrariadavila.com.br', 'www.livrariascuritiba.com.br'];

async function ask(url: string, read: (r: Response) => Promise<Raw>): Promise<Raw | typeof FAIL> {
  try {
    const r = await get(url, 'application/json');
    if (r.status === 404 || r.status === 400) return null;
    return r.ok ? await read(r) : FAIL;
  } catch { return FAIL; }
}

/** null quando o livro não existe nas bases; 'falha' quando nenhuma delas respondeu. */
export async function lookup(isbn: string): Promise<Found | null | 'falha'> {
  const got = await Promise.all([
    ask(`https://brasilapi.com.br/api/isbn/v1/${isbn}`, async (r) => fromBrasil(await r.json())),
    ask(`https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&jscmd=data&format=json`, async (r) => fromOpenLibrary(await r.json())),
    ask(`https://books.google.com/books?bibkeys=ISBN:${isbn}&jscmd=viewapi`, async (r) => fromGoogle(await r.text())),
    ...STORES.map((h) => ask(`https://${h}/api/catalog_system/pub/products/search?fq=alternateIds_Ean:${isbn}`, async (r) => fromStore(await r.json(), isbn))),
  ]);
  const ok = got.filter((x): x is Partial<Found> => Boolean(x) && x !== FAIL);
  const first = (k: 'title' | 'author' | 'publisher') => ok.map((x) => x[k]).find(Boolean) ?? '';
  const covers = [...got.slice(3), ...got.slice(0, 3)].filter((x): x is Partial<Found> => Boolean(x) && x !== FAIL).flatMap((x) => x.covers ?? []).filter((u) => u.startsWith('https://'));
  if (!first('title') && !covers.length) return got.every((x) => x === FAIL) ? 'falha' : null;
  return { title: first('title'), author: first('author'), publisher: first('publisher'), subjects: [...new Set(ok.flatMap((x) => x.subjects ?? []))].slice(0, 20), covers };
}

/** Só busca endereços devolvidos pelas bases acima, e só devolve imagens. */
export async function cover(urls: string[]): Promise<Response | null> {
  for (const u of urls) {
    try {
      const r = await get(u, 'image/*');
      const type = r.headers.get('Content-Type')?.split(';')[0] ?? '';
      if (!r.ok || !/^image\/(jpeg|png|webp)$/.test(type)) continue;
      const body = await r.arrayBuffer();
      if (body.byteLength < 1500 || body.byteLength > 8e6) continue; // pontos de 1 px e arquivos absurdos
      return new Response(body, { headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=604800', 'X-Content-Type-Options': 'nosniff' } });
    } catch { /* tenta a próxima */ }
  }
  return null;
}

export const code = (p: string | string[]) => { const c = isbn13(String(p)); return c === String(p) ? c : null; };
export const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': status === 200 ? 'public, max-age=86400' : 'no-store' } });
