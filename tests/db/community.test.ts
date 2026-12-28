import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { anon, newAdmin, newListing, newUser, service, type User } from './helpers';

const made: string[] = [];
const user = async (n: string) => { const u = await newUser(n); made.push(u.id); return u; };
const isbn = () => { const d = `979${String(Math.floor(Math.random() * 1e9)).padStart(9, '0')}`; return d + ((10 - ([...d].reduce((a, c, i) => a + Number(c) * (i % 2 ? 3 : 1), 0) % 10)) % 10); };
let ana: User, bia: User;
beforeAll(async () => { ana = await user('Ana'); bia = await user('Bia'); });
afterAll(async () => { for (const id of made) await service.auth.admin.deleteUser(id); });
const code = async (u: User, p_prompt = false) => (await u.db.rpc('my_invite', { p_prompt }).throwOnError()).data as { code: string; joined: number; show: boolean };
const signUp = async (convite: string, confirmed: boolean) => { const { data } = await service.auth.admin.createUser({ email: `${crypto.randomUUID()}@teste.local`, password: 'senha-de-teste', email_confirm: confirmed, user_metadata: { name: 'Convidado', convite } }); made.push(data.user!.id); return data.user!.id; };

describe('convites', () => {
  it('conta só cadastro confirmado feito pelo link', async () => {
    const { code: c } = await code(ana);
    expect(c).toMatch(/^[a-z0-9]{10}$/);
    const pend = await signUp(c, false);
    expect((await code(ana)).joined).toBe(0);
    await service.auth.admin.updateUserById(pend, { email_confirm: true });
    expect((await code(ana)).joined).toBe(1);
    await signUp(c, true); await signUp('naoexiste0', true);
    expect((await code(ana)).joined).toBe(2);
  });
  it('não conta o próprio link nem conta antiga, e aceita conta nova uma vez', async () => {
    const eu = await user('Eu'), novo = await user('Novo'), velho = await user('Velho');
    const { code: c } = await code(eu);
    await eu.db.rpc('claim_invite', { p_code: c }).throwOnError();
    await service.from('profiles').update({ created_at: '2026-01-01' }).eq('id', velho.id).throwOnError();
    await velho.db.rpc('claim_invite', { p_code: c }).throwOnError();
    expect((await code(eu)).joined).toBe(0);
    await novo.db.rpc('claim_invite', { p_code: c }).throwOnError(); await novo.db.rpc('claim_invite', { p_code: c }).throwOnError();
    expect((await code(eu)).joined).toBe(1);
  });
  it('a tela aparece uma vez por dia', async () => {
    expect((await code(bia, true)).show).toBe(true);
    expect((await code(bia, true)).show).toBe(false);
  });
  it('ninguém lê quem convidou', async () => {
    for (const d of [anon, ana.db]) for (const t of ['invites', 'invite_joins']) expect((await d.from(t).select('*')).error).toBeTruthy();
    expect((await anon.rpc('my_invite')).error).toBeTruthy();
  });
});

describe('avisos', () => {
  it('avisa por ISBN igual, não pelo próprio anúncio, uma vez por anúncio', async () => {
    const i = isbn();
    await ana.db.rpc('create_alert', { p_isbn: i, p_title: 'Livro esperado' }).throwOnError();
    await newListing(ana, { isbn: i }); await newListing(bia, { isbn: isbn() });
    const hits = async () => (await ana.db.from('alert_hits').select('listing_id, seen_at').throwOnError()).data!;
    expect(await hits()).toHaveLength(0);
    const l = await newListing(bia, { isbn: i });
    expect(await hits()).toMatchObject([{ listing_id: l.id, seen_at: null }]);
    await bia.db.from('listings').update({ status: 'pausado' }).eq('id', l.id).throwOnError();
    await bia.db.from('listings').update({ status: 'ativo' }).eq('id', l.id).throwOnError();
    expect(await hits()).toHaveLength(1);
    expect((await bia.db.from('book_alerts').select('id')).data).toHaveLength(0);
    expect((await bia.db.from('alert_hits').select('alert_id')).data).toHaveLength(0);
    expect((await ana.db.from('book_alerts').select('token')).error).toBeTruthy();
    expect((await anon.from('book_alerts').select('id')).error).toBeTruthy();
    await ana.db.rpc('see_alerts').throwOnError();
    expect((await hits())[0].seen_at).toBeTruthy();
  });
  it('fila de e-mail: só quem aceitou, sem repetir, e só para o servidor', async () => {
    const i = isbn();
    await service.from('app_settings').update({ alert_email: true }).eq('id', true).throwOnError();
    await ana.db.rpc('create_alert', { p_isbn: i, p_title: 'Por e-mail' }).throwOnError();
    await service.from('app_settings').update({ alert_email: false }).eq('id', true).throwOnError();
    const caio = await user('Caio');
    await caio.db.rpc('create_alert', { p_isbn: i, p_title: 'Só na conta' }).throwOnError();
    const l = await newListing(bia, { isbn: i });
    expect((await ana.db.rpc('take_alert_emails')).error).toBeTruthy();
    const take = async () => ((await service.rpc('take_alert_emails', { p_limit: 100 }).throwOnError()).data as { alert_id: string; listing_id: string; email: string; token: string }[]).filter((x) => x.listing_id === l.id);
    const [h, ...more] = await take();
    expect(h.email).toBe(ana.email); expect(more).toHaveLength(0);
    expect(await take()).toHaveLength(0);
    await service.rpc('return_alert_email', { p_alert: h.alert_id, p_listing: l.id }).throwOnError();
    expect(await take()).toHaveLength(1);
    expect((await anon.rpc('cancel_alert', { p_token: h.token })).data).toBe('Por e-mail');
    expect((await anon.rpc('cancel_alert', { p_token: h.token })).data).toBeNull();
  });
});

describe('preço, medição e nome de quem anuncia', () => {
  it('preço vencido não aparece e só a administração grava', async () => {
    const a = await newAdmin(), i = isbn(), j = isbn(); made.push(a.id);
    const row = (k: string, d: Date) => ({ isbn: k, price_cents: 9000, store: 'Loja de teste', url: 'https://exemplo.test/x', checked_on: d.toISOString().slice(0, 10) });
    expect((await ana.db.from('new_prices').insert(row(i, new Date()))).error).toBeTruthy();
    await a.db.from('new_prices').insert([row(i, new Date()), row(j, new Date(Date.now() - 61 * 864e5))]).throwOnError();
    expect((await anon.from('new_prices').select('isbn').in('isbn', [i, j])).data).toEqual([{ isbn: i }]);
    await service.from('new_prices').delete().in('isbn', [i, j]).throwOnError();
    expect((await ana.db.rpc('admin_weekly')).error).toBeTruthy();
    const w = (await a.db.rpc('admin_weekly', { p_weeks: 4 }).throwOnError()).data as Record<string, unknown>[];
    expect(w).toHaveLength(4); expect(w[0].anuncios).toBeGreaterThan(0); expect(w[0].familias).toBeGreaterThan(0);
  });
  it('sem entrar, a busca funciona e o nome não vem', async () => {
    const l = await newListing(ana, { title: 'Livro sem nome exposto' });
    const get = async (d: typeof anon) => ((await d.rpc('search_listings', { p_ids: [l.id] }).throwOnError()).data as { seller_name: string | null }[]);
    expect(await get(anon)).toMatchObject([{ seller_name: null }]);
    expect(await get(bia.db)).toMatchObject([{ seller_name: 'Ana' }]);
    expect((await anon.from('profiles').select('name')).data).toEqual([]);
  });
});
