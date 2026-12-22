import { beforeAll, describe, expect, it } from 'vitest';
import { anon, base, newAdmin, newListing, newUser, service, type User } from './helpers';

let ana: User, bia: User, admin: User;
beforeAll(async () => { [ana, bia, admin] = await Promise.all([newUser('Ana'), newUser('Bia'), newAdmin()]); });
const denied = (r: { error: unknown; data?: unknown }) => Boolean(r.error) || (Array.isArray(r.data) && r.data.length === 0);

describe('contas e contato', () => {
  it('ninguém lê o WhatsApp direto na tabela', async () => {
    expect((await anon.from('profile_contacts').select('*')).error).toBeTruthy();
    expect((await bia.db.from('profile_contacts').select('*').eq('user_id', ana.id)).data).toEqual([]);
  });
  it('contato exige login, conta ativa e anúncio ativo', async () => {
    const l = await newListing(ana);
    expect((await anon.rpc('get_listing_contact', { p_listing: l.id })).error).toBeTruthy();
    expect((await bia.db.rpc('get_listing_contact', { p_listing: l.id })).data).toBe('5521912345678');
    await ana.db.from('listings').update({ status: 'pausado' }).eq('id', l.id).throwOnError();
    expect((await bia.db.rpc('get_listing_contact', { p_listing: l.id })).error?.message).toBe('ANUNCIO_INDISPONIVEL');
  });
  it('limita contatos por dia, contra coleta de telefones', async () => {
    const eve = await newUser('Eve'), seller = await newUser('Vendedora');
    const ls = await Promise.all(Array.from({ length: 41 }, () => newListing(seller)));
    const rs = []; for (const l of ls) rs.push(await eve.db.rpc('get_listing_contact', { p_listing: l.id }));
    expect(rs.slice(0, 40).every((r) => r.data)).toBe(true);
    expect(rs[40].error?.message).toBe('LIMITE_DIARIO');
  });
  it('suspensão não é legível nem editável, e perfil alheio não muda', async () => {
    expect((await ana.db.from('profiles').select('suspended_at')).error).toBeTruthy();
    expect((await ana.db.from('profiles').update({ suspended_at: null } as never).eq('id', ana.id)).error).toBeTruthy();
    expect(denied(await bia.db.from('profiles').update({ name: 'Invadido' }).eq('id', ana.id).select('id'))).toBe(true);
  });
  it('ninguém se torna admin sozinho', async () => {
    expect((await ana.db.from('admins').insert({ user_id: ana.id })).error).toBeTruthy();
  });
});

describe('anúncios', () => {
  it('só o dono edita, muda situação e exclui', async () => {
    const l = await newListing(ana);
    expect(denied(await bia.db.from('listings').update({ price_cents: 1 }).eq('id', l.id).select('id'))).toBe(true);
    expect(denied(await bia.db.from('listings').delete().eq('id', l.id).select('id'))).toBe(true);
    expect((await bia.db.rpc('save_listing', { p_id: l.id, p_data: base, p_photos: [`${bia.id}/${l.id}/${crypto.randomUUID()}.webp`] })).error).toBeTruthy();
    expect((await ana.db.from('listings').update({ status: 'vendido' }).eq('id', l.id).select('sold_at').single()).data?.sold_at).toBeTruthy();
    expect((await ana.db.from('listings').delete().eq('id', l.id).select('id')).data).toHaveLength(1);
  });
  it('não cria anúncio em nome de outra pessoa', async () => {
    expect((await bia.db.from('listings').insert({ seller_id: ana.id, title: 'Falso', category: 'outros', condition: 'bom', price_cents: 1 })).error).toBeTruthy();
    expect((await anon.from('listings').insert({ seller_id: ana.id, title: 'Falso', category: 'outros', condition: 'bom', price_cents: 1 })).error).toBeTruthy();
  });
  it('recusa foto de outra pessoa, anúncio sem foto, ISBN inválido e vendedor sem WhatsApp', async () => {
    const id = crypto.randomUUID(), ok = [`${ana.id}/${id}/${crypto.randomUUID()}.webp`];
    expect((await ana.db.rpc('save_listing', { p_id: id, p_data: base, p_photos: [`${bia.id}/${id}/${crypto.randomUUID()}.webp`] })).error).toBeTruthy();
    expect((await ana.db.rpc('save_listing', { p_id: id, p_data: base, p_photos: [] })).error?.message).toBe('FOTOS_INVALIDAS');
    expect((await ana.db.rpc('save_listing', { p_id: id, p_data: { ...base, isbn: '9780000000001' }, p_photos: ok })).error?.message).toBe('ISBN_INVALIDO');
    const semZap = await newUser('Sem WhatsApp', '');
    await expect(newListing(semZap)).rejects.toMatchObject({ message: 'WHATSAPP_NECESSARIO' });
  });
  it('pausado some para os outros; vendido continua acessível pelo link', async () => {
    const l = await newListing(ana);
    await ana.db.from('listings').update({ status: 'pausado' }).eq('id', l.id).throwOnError();
    expect((await anon.from('listings').select('id').eq('id', l.id)).data).toEqual([]);
    await ana.db.from('listings').update({ status: 'vendido' }).eq('id', l.id).throwOnError();
    expect((await anon.from('listings').select('id').eq('id', l.id)).data).toHaveLength(1);
  });
});

describe('fotos no Storage', () => {
  const img = new Blob([new Uint8Array([1, 2, 3])], { type: 'image/webp' });
  it('envio só na própria pasta, só imagem, exclusão só do dono', async () => {
    const own = `${ana.id}/${crypto.randomUUID()}/${crypto.randomUUID()}.webp`;
    expect((await ana.db.storage.from('fotos').upload(own, img)).error).toBeNull();
    expect((await bia.db.storage.from('fotos').upload(`${ana.id}/x/y.webp`, img)).error).toBeTruthy();
    expect((await anon.storage.from('fotos').upload(`${ana.id}/x/z.webp`, img)).error).toBeTruthy();
    expect((await ana.db.storage.from('fotos').upload(`${ana.id}/x/y.html`, new Blob(['<script>'], { type: 'text/html' }))).error).toBeTruthy();
    await bia.db.storage.from('fotos').remove([own]);
    expect((await fetch(anon.storage.from('fotos').getPublicUrl(own).data.publicUrl)).status).toBe(200);
    expect((await ana.db.storage.from('fotos').remove([own])).data).toHaveLength(1);
  });
});

describe('favoritos e denúncias', () => {
  it('são privados; denúncia é única e não vale para o próprio anúncio', async () => {
    const l = await newListing(ana);
    await bia.db.from('favorites').insert({ listing_id: l.id }).throwOnError();
    expect((await ana.db.from('favorites').select('*').eq('listing_id', l.id)).data).toEqual([]);
    expect((await ana.db.from('reports').insert({ listing_id: l.id, reason: 'outro' })).error).toBeTruthy();
    expect((await bia.db.from('reports').insert({ listing_id: l.id, reason: 'falso' })).error).toBeNull();
    expect((await bia.db.from('reports').insert({ listing_id: l.id, reason: 'falso' })).error).toBeTruthy();
    expect((await ana.db.from('reports').select('*').eq('listing_id', l.id)).data).toEqual([]);
  });
});

describe('administração', () => {
  it('usuário comum e visitante não executam nada de admin', async () => {
    const l = await newListing(ana);
    for (const c of [ana.db, anon]) {
      for (const [fn, args] of [['admin_stats', {}], ['admin_users', {}], ['admin_set_suspended', { p_user: bia.id, p_suspended: true }], ['admin_remove_listing', { p_listing: l.id, p_reason: 'teste' }], ['admin_replace_items', { p_list: crypto.randomUUID(), p_items: [] }], ['admin_roll_year', { p_school: crypto.randomUUID(), p_from: 2026, p_to: 2027 }]] as const)
        expect((await c.rpc(fn, args as never)).error, fn).toBeTruthy();
      expect((await c.from('schools').insert({ slug: 'x-y', name: 'Escola X', network: 'municipal' })).error).toBeTruthy();
      expect(denied(await c.from('app_settings').update({ target_school_year: 2030 }).eq('id', true).select())).toBe(true);
      expect(denied(await c.from('contact_messages').select('*'))).toBe(true);
    }
  });
  it('remove anúncio, resolve denúncia e o vendedor não consegue reativar', async () => {
    const l = await newListing(ana);
    await bia.db.from('reports').insert({ listing_id: l.id, reason: 'copia_ilegal' }).throwOnError();
    expect((await admin.db.rpc('admin_remove_listing', { p_listing: l.id, p_reason: 'Cópia ilegal' })).data).toHaveLength(1);
    expect((await admin.db.from('reports').select('status').eq('listing_id', l.id).single()).data?.status).toBe('procedente');
    expect(denied(await ana.db.from('listings').update({ status: 'ativo' }).eq('id', l.id).select('id'))).toBe(true);
    expect((await ana.db.from('listings').select('removal_reason').eq('id', l.id).single()).data?.removal_reason).toBe('Cópia ilegal');
    expect((await anon.from('listings').select('id').eq('id', l.id)).data).toEqual([]);
  });
  it('suspensão tira anúncios do ar e bloqueia novas ações', async () => {
    const x = await newUser('Suspensa'), l = await newListing(x);
    await admin.db.rpc('admin_set_suspended', { p_user: x.id, p_suspended: true }).throwOnError();
    expect((await anon.rpc('search_listings', { p_ids: [l.id] })).data).toEqual([]);
    await expect(newListing(x)).rejects.toBeTruthy();
    expect((await x.db.storage.from('fotos').upload(`${x.id}/a/b.webp`, new Blob(['a'], { type: 'image/webp' }))).error).toBeTruthy();
    expect(denied(await x.db.from('listings').update({ price_cents: 1 }).eq('id', l.id).select('id'))).toBe(true);
  });
  it('excluir a conta apaga tudo da pessoa', async () => {
    const x = await newUser('De saída'), l = await newListing(x);
    expect((await x.db.rpc('delete_my_account')).error).toBeNull();
    expect((await service.from('listings').select('id').eq('id', l.id)).data).toEqual([]);
    expect((await service.auth.admin.getUserById(x.id)).data.user).toBeNull();
  });
  it('limita mensagens de contato repetidas', async () => {
    const m = { p_name: 'Teste', p_email: `${crypto.randomUUID()}@teste.local`, p_subject: 'Assunto', p_message: 'Mensagem de teste' };
    for (let i = 0; i < 3; i++) expect((await anon.rpc('send_contact_message', m)).error).toBeNull();
    expect((await anon.rpc('send_contact_message', m)).error?.message).toBe('LIMITE_MENSAGENS');
  });
});
