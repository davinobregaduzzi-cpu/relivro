import { describe, expect, it } from 'vitest';
import { isbn13, parseMoney, parseWhatsapp, safePath } from '../../src/lib/format';
import { parseItems } from '../../src/lib/importItems';
import { categoryOf, combine, gradeIn } from '../../src/lib/bookInfo';
import { byIsbn, fromBrasil, fromGoogle, fromOpenLibrary, fromStore } from '../../functions/_isbn';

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
    expect(['35 reais', 'R$40,00', '35,', '35,-', '60 REAIS'].map(parseMoney)).toEqual([3500, 4000, 3500, 3500, 6000]);
    expect(['', 'abc', '-5', '3,999'].map(parseMoney)).toEqual([null, null, null, null]);
  });
  it('só aceita celular com DDD', () => {
    expect(parseWhatsapp('(21) 91234-5678')).toBe('5521912345678');
    expect(parseWhatsapp('+55 21 91234 5678')).toBe('5521912345678');
    expect(['021 91234-5678', '91234-5678', '0 21 912345678'].map(parseWhatsapp)).toEqual(Array(3).fill('5521912345678'));
    expect(['2612-3456', '1234-5678', '21 2612-3456'].map(parseWhatsapp)).toEqual([null, null, null]);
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

describe('livro pelo ISBN', () => {
  const row = (grade: string, over = {}) => ({ title: 'Teláris Matemática - 6º ano', author: null, publisher: 'Ática', subject: 'Matemática', school_lists: { grade, school_year: 2027 }, ...over });
  const ext = { title: 'TELARIS', author: 'Luiz Roberto Dante', publisher: 'Editora Ática', subjects: ['Ensino Fundamental'] };
  it('dá preferência às listas das escolas e completa com a base externa', () => {
    expect(combine([row('6-ano')], ext)).toMatchObject({ title: 'Teláris Matemática - 6º ano', author: 'Luiz Roberto Dante', publisher: 'Ática', category: 'didatico', grade: '6-ano' });
    expect(combine([], null)).toBeNull();
  });
  it('não escolhe a série quando o livro serve a várias', () => {
    const b = combine([row('1-serie', { title: 'Física Volume único' }), row('2-serie', { title: 'Física Volume único' })], null)!;
    expect([b.grade, b.grades]).toEqual(['', ['1-serie', '2-serie']]);
  });
  it('lê a série no texto', () => {
    expect(['Geografia 6º ano', 'História 9° Ano', 'Química, 2ª série, ensino médio', 'Biologia 1º ano Ensino Médio', 'Infantil 4', '1º ao 5º ano', 'Volume 3', 'Cem anos de solidão', '1º ano e 2º ano'].map(gradeIn))
      .toEqual(['6-ano', '9-ano', '2-serie', '1-serie', 'infantil-4', '', '', '', '']);
  });
  it('classifica sem adivinhar', () => {
    expect(categoryOf('Dom Casmurro', ['Projeto literário'], true)).toBe('literatura');
    expect(categoryOf('Minidicionário Houaiss', ['Dicionário'], true)).toBe('referencia');
    expect(categoryOf('Own it! Level 2 Workbook', ['Inglês'], true)).toBe('idiomas');
    expect(categoryOf('Memórias Póstumas de Brás Cubas', ['Produção textual, 1º período'], true)).toBe('literatura');
    expect(categoryOf('Um livro qualquer', [], false)).toBe('');
  });
  it('interpreta as respostas das bases', () => {
    expect(fromBrasil({ title: 'DOM CASMURRO', subtitle: null, authors: ['ASSIS, MACHADO DE'], publisher: 'EDITORA ATICA LTDA', subjects: ['Literatura'], cover_url: null })).toEqual({ title: 'Dom Casmurro', author: 'Machado de Assis', publisher: 'Editora Atica', subjects: ['Literatura'], covers: [] });
    expect(fromOpenLibrary({})).toBeNull();
    expect(byIsbn('9788510089678')[0]).toContain('BMQ_GEOGRAFIA_4oAno');
    expect(byIsbn('9788516123215')).toEqual([expect.stringContaining('capa_la_9ow1'), 'https://capas.leitura.com.br/600/9788516123215.jpg']);
    expect(byIsbn('9788508193103')).toEqual(['https://capas.leitura.com.br/600/9788508193103.jpg']);
    const kit = [{ productName: 'KIT TELÁRIS', items: [{ ean: '1', images: [{ imageUrl: 'https://a/kit.jpg' }] }] }];
    expect(fromStore(kit, '9788508193103')).toBeNull();
    expect(fromStore([...kit, { productName: 'TELÁRIS GEOGRAFIA', items: [{ ean: '9788508193103', images: [{ imageUrl: 'https://a/1.jpg' }] }] }], '9788508193103')).toEqual({ title: 'Teláris Geografia', covers: ['https://a/1.jpg'] });
    expect(fromGoogle('var _GBSBookInfo = {"ISBN:1":{"thumbnail_url":"https://books.google.com/books/content?id\\u003dA\\u0026zoom=5\\u0026edge=curl"}};')?.covers).toHaveLength(1);
  });
});
