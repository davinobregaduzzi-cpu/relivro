// Identifica um livro pelo ISBN em fontes públicas e gratuitas, sem chave:
// BrasilAPI (Câmara Brasileira do Livro e Mercado Editorial), Open Library e Google Livros (só a capa).
// As capas de didáticos vêm da busca pública de livrarias, que as outras bases quase não cobrem.
import { isbn13 } from '../src/lib/format';

export interface Found { title: string; author: string; publisher: string; subjects: string[]; covers: string[] }
type Raw = Partial<Found> | null;
const FAIL = Symbol('falha');

const get = (url: string, type: string, wait = 6000) => fetch(url, {
  headers: { Accept: type, 'User-Agent': 'Mozilla/5.0 (compatible; livros-usados)' }, signal: AbortSignal.timeout(wait),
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
/** A Editora do Brasil não tem busca por ISBN: capas das páginas dela que trazem o ISBN do livro, conferidas em 22/12/2026. */
/** Capas conferidas uma a uma pelo ISBN, para livros que as livrarias consultadas ao vivo não têm. */
const KNOWN: Record<string, string> = {
  '9788510104678': 'https://www.editoradobrasil.com.br/wp-content/uploads/2026/08/4-INHIS_M26_LE_capa_PF_150dpi.jpg',
  '9788510104630': 'https://www.editoradobrasil.com.br/wp-content/uploads/2026/08/6-INFIL_M26_LE_capa_PF_150dpi.jpg',
  '9788510104616': 'https://www.editoradobrasil.com.br/wp-content/uploads/2026/08/7-INSOC_M26_LE_capa_PF_150dpi.jpg',
  '9788510100618': 'https://www.editoradobrasil.com.br/wp-content/uploads/2025/06/mockup_conexoes_e_vivencias_comp_lp6.png',
  '9788510100632': 'https://www.editoradobrasil.com.br/wp-content/uploads/2025/06/mockup_conexoes_e_vivencias_comp_lp7.png',
  '9788510100601': 'https://www.editoradobrasil.com.br/wp-content/uploads/2025/06/mockup_conexoes_e_vivencias_comp_lp8.png',
  '9788510100588': 'https://www.editoradobrasil.com.br/wp-content/uploads/2025/06/mockup_conexoes_e_vivencias_comp_lp9.png',
  '9788510090582': 'https://www.editoradobrasil.com.br/wp-content/uploads/2023/08/Amplitude-HISTORIA_6oAno.png',
  '9788510090131': 'https://www.editoradobrasil.com.br/wp-content/uploads/2023/08/Amplitude-HISTORIA_7oAno.png',
  '9788510089432': 'https://www.editoradobrasil.com.br/wp-content/uploads/2023/08/Amplitude-HISTORIA_8oAno.png',
  '9788510089401': 'https://www.editoradobrasil.com.br/wp-content/uploads/2023/08/Amplitude-HISTORIA_9oAno.png',
  '9788510089678': 'https://www.editoradobrasil.com.br/wp-content/uploads/2023/08/BMQ_GEOGRAFIA_4oAno_650x810.jpg',
  '9788510089647': 'https://www.editoradobrasil.com.br/wp-content/uploads/2023/08/BMQ_GEOGRAFIA_5oAno_650x810-1.jpg',
  '9786557798287': 'https://scolados.vteximg.com.br/arquivos/ids/222554/capa.jpg',
  '9786557798300': 'https://scolados.vteximg.com.br/arquivos/ids/222545/capa.jpg',
  '9786588533031': 'https://scolados.vteximg.com.br/arquivos/ids/176713/capa.jpg',
  '9786588533048': 'https://scolados.vteximg.com.br/arquivos/ids/176712/capa.jpg',
  '9786588533086': 'https://scolados.vteximg.com.br/arquivos/ids/209442/capa.jpg',
  '9786588533093': 'https://scolados.vteximg.com.br/arquivos/ids/221957/capa.jpg',
  '9786588533291': 'https://scolados.vteximg.com.br/arquivos/ids/209441/capa.jpg',
  '9786588533352': 'https://scolados.vteximg.com.br/arquivos/ids/225237/capa.jpg',
  '9788516123239': 'https://scolados.vteximg.com.br/arquivos/ids/158144/capa.jpg',
  '9788516134570': 'https://scolados.vteximg.com.br/arquivos/ids/223896/capa.jpg',
  '9788516134587': 'https://scolados.vteximg.com.br/arquivos/ids/223898/capa.jpg',
  '9788516134600': 'https://scolados.vteximg.com.br/arquivos/ids/222165/capa.jpg',
  '9788516134617': 'https://scolados.vteximg.com.br/arquivos/ids/222180/capa.jpg',
  '9788516134624': 'https://scolados.vteximg.com.br/arquivos/ids/222179/capa.jpg',
  '9788552724575': 'https://scolados.vteximg.com.br/arquivos/ids/224513/capa.jpg',
  '9788596051217': 'https://scolados.vteximg.com.br/arquivos/ids/225262/capa.jpg',
  '9788596051231': 'https://scolados.vteximg.com.br/arquivos/ids/225264/capa.jpg',
  '9788596052634': 'https://scolados.vteximg.com.br/arquivos/ids/225257/capa.jpg',
  '9788596052658': 'https://scolados.vteximg.com.br/arquivos/ids/225261/capa.jpg',
  '9788596052672': 'https://scolados.vteximg.com.br/arquivos/ids/225263/capa.jpg',
  '9788516123215': 'https://www.richmond.com.br/data/files/6B/50/9A/F3/56114710C39A014728A808A8/capa_la_9ow1_460x620.jpg',
  '9786588533420': 'https://img.travessa.com.br/livro/BA/1e/1e1d2297-32e6-4286-966a-1d165d0fadc1.jpg',
  '9786557674932': 'https://imagens.disal.com.br/produtos/ampliada/8964394.jpg',
  '9786557674970': 'https://imagens.disal.com.br/produtos/ampliada/8964424.jpg',
  '9788552724469': 'https://www.acfdistribuidora.com.br/uploads/images/2026/10/12257-porjeto-presente-historia-geografia-ciencias-1-ano-1792690627.jpg',
  '9786586833430': 'https://static.wixstatic.com/media/5a4139_b4356734932a470db708456bdeafefec~mv2.jpg/v1/fit/w_700,h_900,q_85/capa.jpg',
  '9786586833409': 'https://static.wixstatic.com/media/5a4139_ecc2165c23144d689f2652f6a548a849~mv2.jpg/v1/fit/w_700,h_900,q_85/capa.jpg',
  '9786586833362': 'https://static.wixstatic.com/media/5a4139_cdc5c62ede23432188cff9e93591e560~mv2.jpg/v1/fit/w_700,h_900,q_85/capa.jpg',
};
/** Capas guardadas por ISBN, sem dados do livro. Só entram quando as livrarias não têm a imagem. */
export const byIsbn = (isbn: string) => [...(KNOWN[isbn] ? [KNOWN[isbn]] : []), `https://capas.leitura.com.br/600/${isbn}.jpg`];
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
  const from = (xs: (typeof got)[number][]) => xs.flatMap((x) => (x && x !== FAIL ? x.covers ?? [] : [])).filter((u) => u.startsWith('https://'));
  const covers = [...from(got.slice(3)), ...byIsbn(isbn), ...from(got.slice(0, 3))];
  if (!ok.length) return got.every((x) => x === FAIL) ? 'falha' : null;
  return { title: first('title'), author: first('author'), publisher: first('publisher'), subjects: [...new Set(ok.flatMap((x) => x.subjects ?? []))].slice(0, 20), covers };
}

/** Só busca endereços devolvidos pelas bases acima, e só devolve imagens. */
export async function cover(urls: string[]): Promise<Response | null> {
  for (const u of urls) {
    try {
      const r = await get(u, 'image/*', 12000);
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
