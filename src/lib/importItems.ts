import { isbn13 } from './format';
import type { ListItem } from './types';

export type DraftItem = Pick<ListItem, 'kind' | 'title' | 'author' | 'publisher' | 'isbn' | 'edition' | 'subject' | 'quantity' | 'notes'>;
export const COLUMNS = ['tipo', 'titulo', 'autor', 'editora', 'isbn', 'edicao', 'disciplina', 'quantidade', 'observacao'] as const;
const KEY: Record<(typeof COLUMNS)[number], keyof DraftItem> = { tipo: 'kind', titulo: 'title', autor: 'author', editora: 'publisher', isbn: 'isbn', edicao: 'edition', disciplina: 'subject', quantidade: 'quantity', observacao: 'notes' };
const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

function cells(text: string, sep: string): string[][] {
  const rows: string[][] = [[]];
  let cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; } else cell += c; }
    else if (c === '"' && !cell) quoted = true;
    else if (c === sep) { rows.at(-1)!.push(cell); cell = ''; }
    else if (c === '\n') { rows.at(-1)!.push(cell); cell = ''; rows.push([]); }
    else if (c !== '\r') cell += c;
  }
  rows.at(-1)!.push(cell);
  return rows.map((r) => r.map((x) => x.trim())).filter((r) => r.some(Boolean));
}

/** Lê o que foi colado de uma planilha (tabulação) ou CSV (; ou ,). Com cabeçalho, a ordem das colunas é livre. */
export function parseItems(text: string): { items: DraftItem[]; errors: string[] } {
  const first = text.split('\n')[0];
  const sep = first.includes('\t') ? '\t' : first.includes(';') ? ';' : ',';
  const rows = cells(text, sep);
  if (!rows.length) return { items: [], errors: ['Nada para importar.'] };
  const header = rows[0].map(plain);
  const named = header.includes('titulo');
  const order = named ? header : [...COLUMNS];
  const errors: string[] = named ? header.filter((h) => h && !(h in KEY)).map((h) => `Coluna “${h}” não reconhecida e ignorada.`) : [];
  const items = rows.slice(named ? 1 : 0).flatMap((r, i) => {
    const line = i + (named ? 2 : 1);
    const it: DraftItem = { kind: 'livro', title: '', author: null, publisher: null, isbn: null, edition: null, subject: null, quantity: null, notes: null };
    order.forEach((h, k) => {
      const field = KEY[h as keyof typeof KEY], v = r[k] ?? '';
      if (!field || !v) return;
      if (field === 'kind') it.kind = plain(v).startsWith('mat') ? 'material' : 'livro';
      else it[field] = v;
    });
    if (!it.title) { errors.push(`Linha ${line}: sem título, ignorada.`); return []; }
    if (it.isbn) {
      const ok = isbn13(it.isbn);
      if (!ok) errors.push(`Linha ${line}: ISBN “${it.isbn}” inválido, deixado em branco. Confira no documento.`);
      it.isbn = ok;
    }
    return [it];
  });
  return { items, errors };
}
