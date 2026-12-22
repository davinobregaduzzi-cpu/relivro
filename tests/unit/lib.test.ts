import { describe, expect, it } from 'vitest';
import { isbn13, parseMoney, parseWhatsapp, safePath } from '../../src/lib/format';
import { parseItems } from '../../src/lib/importItems';

describe('formatos', () => {
  it('normaliza ISBN-10 e 13 e recusa inválidos', () => {
    expect(isbn13('0-306-40615-2')).toBe('9780306406157');
    expect(isbn13('978-0-306-40615-7')).toBe('9780306406157');
    expect(isbn13('080442957X')).toBe('9780804429573');
    expect(isbn13('9780306406158')).toBeNull();
    expect(isbn13('123')).toBeNull();
  });
  it('lê preços brasileiros', () => {
    expect([ '35', '35,9', 'R$ 1.200,50', '1.200', '35.90', '0' ].map(parseMoney)).toEqual([3500, 3590, 120050, 120000, 3590, 0]);
    expect(['', 'abc', '-5', '3,999'].map(parseMoney)).toEqual([null, null, null, null]);
  });
  it('só aceita celular com DDD', () => {
    expect(parseWhatsapp('(21) 91234-5678')).toBe('5521912345678');
    expect(parseWhatsapp('+55 21 91234 5678')).toBe('5521912345678');
    expect(parseWhatsapp('2612-3456')).toBeNull();
  });
  it('não redireciona para fora do site', () => {
    expect(['/conta', '//mal.com', '/\\mal.com', 'https://mal.com', null].map(safePath)).toEqual(['/conta', '/', '/', '/', '/']);
  });
});
describe('importação de listas', () => {
  it('aceita cabeçalho em qualquer ordem e aspas', () => {
    const r = parseItems('ISBN;Título;Editora;Tipo\n978-0-306-40615-7;"Física; volume 1";Editora X;livro\n;Caderno;;material');
    expect(r.errors).toEqual([]);
    expect(r.items).toMatchObject([{ kind: 'livro', title: 'Física; volume 1', isbn: '9780306406157', publisher: 'Editora X' }, { kind: 'material', title: 'Caderno' }]);
  });
  it('avisa ISBN inválido sem inventar um', () => {
    const r = parseItems('titulo\tisbn\nLivro A\t9780000000001');
    expect(r.items[0].isbn).toBeNull();
    expect(r.errors[0]).toMatch(/Linha 2.*inválido/);
  });
});
