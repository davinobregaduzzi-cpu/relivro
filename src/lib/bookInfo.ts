import { GRADES } from './constants';
import { db } from './supabase';

export interface External { title: string; author: string; publisher: string; subjects: string[]; cover: boolean }
export interface ListRow { title: string; author: string | null; publisher: string | null; subject: string | null; school_lists: { grade: string; school_year: number } }
export interface BookInfo { title: string; author: string; publisher: string; category: string; grade: string; grades: string[]; cover: boolean }

const plain = (s: string) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Série escrita no título ou nos assuntos. Vazia se não houver ou se houver mais de uma. */
export function gradeIn(text: string): string {
  const t = plain(text), medio = /ensino medio/.test(t), found = new Set<string>();
  if (/[1-9]\s*[oa°.]?\s*(ao?|e|-|ate o)\s*[1-9]\s*[oa°.]?\s*(ano|serie)\b/.test(t)) return ''; // "1º ao 5º ano"
  for (const [, n] of t.matchAll(/(?<!\d)([1-9])\s*[o°.]?\s*ano\b/g)) found.add(medio && Number(n) <= 3 ? `${n}-serie` : `${n}-ano`);
  for (const [, n] of t.matchAll(/(?<!\d)([1-3])\s*[a.]?\s*serie\b/g)) if (medio) found.add(`${n}-serie`);
  for (const [, n] of t.matchAll(/\binfantil\s*([1-5])\b/g)) found.add(`infantil-${n}`);
  return found.size === 1 ? [...found][0] : '';
}

/** Categoria pelos assuntos e pelo título. Vazia quando não dá para saber. */
export function categoryOf(title: string, subjects: string[], inList: boolean): string {
  const s = plain(subjects.join(' | ')), t = plain(title), all = `${t} | ${s}`;
  if (/dicionario|dictionar|\batlas\b/.test(all)) return 'referencia';
  if (/vestibular|\benem\b/.test(all)) return 'vestibular';
  if (/ingles|espanhol|frances|\benglish\b|lingua estrangeira|foreign language/.test(s) || /workbook|student'?s book|pupil'?s book|activity book|libro del alumno|\benglish\b|\bespanol\b/.test(t)) return 'idiomas';
  if (gradeIn(title) || /didatic|livro-texto|textbook|ensino (fundamental|medio)|educacao infantil/.test(all.replace(/paradidatic\w*/g, ''))) return 'didatico';
  if (/literatur|literari|ficcao|fiction|romance|poesia|poetry|contos|cronicas|paradidatic|juvenil|juvenile|quadrinhos|fabulas/.test(s)) return 'literatura';
  if (inList) return /leitura|producao textual|redacao/.test(s) && !/\d|volume/.test(t) ? 'literatura' : 'didatico';
  return '';
}

/** As listas conferidas das escolas valem mais que as bases externas. */
export function combine(rows: ListRow[], ext: External | null): BookInfo | null {
  if (!rows.length && !ext) return null;
  const pick = (k: 'title' | 'author' | 'publisher') => rows.map((r) => r[k]).find(Boolean) || ext?.[k] || '';
  const title = pick('title'), subjects = [...rows.map((r) => r.subject ?? ''), ...(ext?.subjects ?? [])];
  const year = Math.max(0, ...rows.map((r) => r.school_lists.school_year));
  const grades = GRADES.map((g) => g.id).filter((g) => rows.some((r) => r.school_lists.school_year === year && r.school_lists.grade === g));
  return {
    title: title.slice(0, 200), author: pick('author').slice(0, 200), publisher: pick('publisher').slice(0, 120),
    category: categoryOf(title, subjects, rows.length > 0), grades,
    grade: grades.length ? (grades.length === 1 ? grades[0] : gradeIn(title)) : gradeIn([title, ...subjects].join(' | ')), cover: Boolean(ext?.cover),
  };
}

/** null: não encontrado. Lança erro se nenhuma fonte respondeu. */
export async function findBook(isbn: string): Promise<BookInfo | null> {
  const [lists, ext] = await Promise.allSettled([
    db.from('list_items').select('title, author, publisher, subject, school_lists!inner(grade, school_year)').eq('isbn', isbn).eq('kind', 'livro').eq('school_lists.is_published', true).limit(60).throwOnError().then((r) => r.data as unknown as ListRow[]),
    fetch(`/api/isbn/${isbn}`, { signal: AbortSignal.timeout(12000) }).then(async (r) => { if (r.status === 404) return null; if (!r.ok) throw new Error('BASES'); return (await r.json()) as External; }),
  ]);
  const rows = lists.status === 'fulfilled' ? lists.value : [];
  if (!rows.length && ext.status === 'rejected') throw ext.reason;
  return combine(rows, ext.status === 'fulfilled' ? ext.value : null);
}

export async function findCover(isbn: string): Promise<File | null> {
  try {
    const r = await fetch(`/api/capa/${isbn}`, { signal: AbortSignal.timeout(15000) });
    if (!r.ok) return null;
    const blob = await r.blob(), bmp = await createImageBitmap(blob), ok = bmp.width >= 90 && bmp.height >= 120;
    bmp.close();
    return ok ? new File([blob], 'capa', { type: blob.type }) : null;
  } catch { return null; }
}
