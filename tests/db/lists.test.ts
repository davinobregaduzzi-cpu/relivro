import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { anon, newAdmin, newListing, newUser, service, type User } from './helpers';

let admin: User, ana: User, school: string, list: string;
const I = { fis: '9780306406157', outro: '9780804429573' };
beforeAll(async () => {
  [admin, ana] = await Promise.all([newAdmin(), newUser('Ana')]);
  school = (await admin.db.from('schools').insert({ slug: `teste-${crypto.randomUUID()}`, name: 'Escola de teste automatizado', network: 'particular' }).select('id').single().throwOnError()).data!.id;
  list = (await admin.db.from('school_lists').insert({ school_id: school, school_year: 2026, grade: '6-ano' }).select('id').single().throwOnError()).data!.id;
});
afterAll(async () => { await service.from('schools').delete().eq('id', school); });

async function match(items: object[]) {
  await admin.db.rpc('admin_replace_items', { p_list: list, p_items: items }).throwOnError();
  const { data } = await admin.db.rpc('match_school_list', { p_list: list }).throwOnError();
  return data as { match: string; listing_id: string }[];
}

describe('publicação de listas', () => {
  it('exige fonte e data, e o rascunho não vaza', async () => {
    const pub = (x: object) => admin.db.from('school_lists').update({ is_published: true, ...x }).eq('id', list);
    expect((await pub({})).error?.message).toMatch(/lista_publicada_exige_fonte/);
    expect((await anon.from('school_lists').select('id').eq('id', list)).data).toEqual([]);
    expect((await pub({ source_url: 'https://escola.exemplo/lista.pdf', last_verified_at: '2026-12-22' })).error).toBeNull();
    expect((await anon.from('school_lists').select('id').eq('id', list)).data).toHaveLength(1);
  });
  it('virada de ano gera rascunho com itens e sem fonte, uma vez só', async () => {
    await admin.db.rpc('admin_replace_items', { p_list: list, p_items: [{ title: 'Livro A', kind: 'livro' }] }).throwOnError();
    expect((await admin.db.rpc('admin_roll_year', { p_school: school, p_from: 2026, p_to: 2027 })).data).toBe(1);
    expect((await admin.db.rpc('admin_roll_year', { p_school: school, p_from: 2026, p_to: 2027 })).data).toBe(0);
    const { data } = await admin.db.from('school_lists').select('is_published, source_url, last_verified_at, list_items(title)').eq('school_id', school).eq('school_year', 2027).single();
    expect(data).toMatchObject({ is_published: false, source_url: null, last_verified_at: null, list_items: [{ title: 'Livro A' }] });
  });
  it('recusa ISBN inválido sem perder os itens atuais', async () => {
    expect((await admin.db.rpc('admin_replace_items', { p_list: list, p_items: [{ title: 'X', isbn: '9780000000001' }] })).error?.message).toMatch(/ISBN_INVALIDO/);
    expect((await admin.db.from('list_items').select('title').eq('list_id', list)).data).toEqual([{ title: 'Livro A' }]);
  });
});

describe('correspondência entre lista e anúncios', () => {
  const t = `Zorbia ${crypto.randomUUID().slice(0, 4)}`; // título único, para não cruzar com outros testes
  it('mesmo ISBN é encontrado, mesmo com título diferente', async () => {
    const l = await newListing(ana, { title: `Outro nome ${t}`, isbn: '0-306-40615-2' });
    expect(await match([{ title: 'Física para todos', isbn: I.fis }])).toMatchObject([{ match: 'encontrado', listing_id: l.id }]);
  });
  it('título igual com ISBN diferente ou ausente pede confirmação', async () => {
    const l = await newListing(ana, { title: `Geografia ${t} 6º ano`, isbn: I.outro, publisher: 'Editora Um' });
    expect(await match([{ title: `GEOGRAFIA ${t}, 6° ano`, publisher: 'Um' }])).toMatchObject([{ match: 'confirmar_edicao', listing_id: l.id }]);
  });
  it('não confunde volumes, séries nem editoras', async () => {
    await newListing(ana, { title: `História ${t} 7` });
    expect(await match([{ title: `História ${t} 6` }])).toEqual([]);
    await newListing(ana, { title: `Ciências ${t}`, grade: '7-ano' });
    expect(await match([{ title: `Ciências ${t}` }])).toEqual([]);
    await newListing(ana, { title: `Arte ${t} mundo`, publisher: 'Editora Alfa' });
    expect(await match([{ title: `Arte ${t} mundo`, publisher: 'Editora Beta' }])).toEqual([]);
  });
  it('anúncio pausado ou vendido fica indisponível', async () => {
    const l = await newListing(ana, { title: `Química ${t} viva` });
    expect(await match([{ title: `Química ${t} viva` }])).toHaveLength(1);
    await ana.db.from('listings').update({ status: 'vendido' }).eq('id', l.id).throwOnError();
    expect(await match([{ title: `Química ${t} viva` }])).toEqual([]);
  });
});

describe('busca', () => {
  it('acha por título, autor, editora e ISBN, sem depender de acento', async () => {
    const k = `q${crypto.randomUUID().slice(0, 6)}`;
    const a = await newListing(ana, { title: `Português ${k}`, author: 'João Müller', publisher: 'Ática', isbn: '9788535914849', price_cents: 1000, condition: 'novo' });
    const b = await newListing(ana, { title: `Inglês ${k}`, price_cents: 5000, grade: '7-ano' });
    const find = async (p: object) => ((await anon.rpc('search_listings', p)).data as { id: string }[]).map((x) => x.id);
    expect(await find({ p_query: `portugues ${k}` })).toEqual([a.id]);
    expect(await find({ p_query: `muller atica ${k}` })).toEqual([a.id]);
    expect(await find({ p_query: '978-85-359-1484-9' })).toContain(a.id);
    expect(await find({ p_query: k, p_sort: 'maior-preco' })).toEqual([b.id, a.id]);
    expect(await find({ p_query: k, p_sort: 'menor-preco' })).toEqual([a.id, b.id]);
    expect(await find({ p_query: k, p_sort: 'antigos' })).toEqual([a.id, b.id]);
    expect(await find({ p_query: k, p_max: 2000 })).toEqual([a.id]);
    expect(await find({ p_query: k, p_grades: ['7-ano'] })).toEqual([b.id]);
    expect(await find({ p_query: k, p_conditions: ['novo'] })).toEqual([a.id]);
    expect(await find({ p_query: "%'; drop table xyzw --" })).toEqual([]);
  });
});

describe('busca do jeito que as pessoas escrevem', () => {
  const k = `q${crypto.randomUUID().slice(0, 5).replace(/[0-9]/g, 'x')}`; // palavra única, para não cruzar com outros anúncios
  const find = async (q: string) => ((await anon.rpc('search_listings', { p_query: q }).throwOnError()).data as { title: string; similar: boolean }[]).map((r) => [r.title, r.similar]);
  beforeAll(async () => {
    await newListing(ana, { title: `Descobrindo ${k} geografia`, grade: '7-ano' });
    await newListing(ana, { title: `Descobrindo ${k} geografia especial`, grade: '8-ano' });
  });
  it('entende a série e ignora palavras soltas', async () => {
    expect(await find(`livro de geografia ${k} 7º ano`)).toEqual([[`Descobrindo ${k} geografia`, false]]);
    expect(await find(`${k} 7 ano`)).toEqual([[`Descobrindo ${k} geografia`, false]]);
  });
  it('acha pela matéria da lista da escola, pelo ISBN em comum', async () => {
    const l = await newListing(ana, { title: `Caminhos ${k}`, isbn: '9788502616127', grade: '6-ano' });
    await admin.db.rpc('admin_replace_items', { p_list: list, p_items: [{ title: `Caminhos ${k}`, isbn: '9788502616127', subject: `Filosofia ${k}z` }] }).throwOnError();
    await admin.db.from('school_lists').update({ is_published: true, source_url: 'https://escola.exemplo/lista.pdf', last_verified_at: '2026-12-22' }).eq('id', list).throwOnError();
    expect(await find(`filosofia ${k}z 6 ano`)).toEqual([[`Caminhos ${k}`, false]]);
    await ana.db.from('listings').delete().eq('id', l.id).throwOnError();
  });
  it('pelo ISBN, traz também o anúncio sem ISBN com o mesmo título, avisando', async () => {
    await admin.db.rpc('admin_replace_items', { p_list: list, p_items: [{ title: `Mapas ${k}`, isbn: '9788516123277' }] }).throwOnError();
    await newListing(ana, { title: `Mapas ${k}` });
    expect(await find('978-85-16-12327-7')).toEqual([[`Mapas ${k}`, true]]);
    await admin.db.rpc('admin_replace_items', { p_list: list, p_items: [{ title: `Mapas ${k}`, subject: `Bilíngue ${k}y` }] }).throwOnError();
    expect(await find(`livro de bilingue ${k}y 6 ano`)).toEqual([[`Mapas ${k}`, false]]);
  });
  it('tolera erro de digitação e avisa que é parecido', async () => {
    const r = await find(`descobrnido ${k} geogarfia especial`);
    expect(r[0]).toEqual([`Descobrindo ${k} geografia especial`, true]);
    expect(await find(`zzyyxxww ${k}vvuu qqppooii`)).toEqual([]);
  });
});
