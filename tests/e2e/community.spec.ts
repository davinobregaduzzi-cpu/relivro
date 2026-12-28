import { expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';
import { newAdmin, newListing, newUser, service, type User } from '../db/helpers';

const uid = () => crypto.randomUUID().slice(0, 8);
const newIsbn = () => { const d = `979${String(Math.floor(Math.random() * 1e9)).padStart(9, '0')}`; return d + ((10 - ([...d].reduce((a, c, i) => a + Number(c) * (i % 2 ? 3 : 1), 0) % 10)) % 10); };
const cover = () => sharp({ create: { width: 300, height: 400, channels: 3, background: '#a33' } }).png().toBuffer();
const MAIL = process.env.MAILPIT_URL ?? 'http://127.0.0.1:54324';
let made: string[] = [], schools: string[] = [];
const user = async (name = 'Família Teste') => { const u = await newUser(name); made.push(u.id); return u; };
test.afterEach(async () => {
  for (const id of made) await service.auth.admin.deleteUser(id);
  for (const id of schools) { await service.from('school_lists').delete().eq('school_id', id); await service.from('schools').delete().eq('id', id); }
  made = []; schools = [];
});
test.beforeEach(({ page }) => { page.on('pageerror', (e) => { throw e; }); });

async function school(withList = true) {
  const k = uid(), name = `Colégio de Teste ${k}`, slug = `teste-${k}`, isbns = [newIsbn(), newIsbn()];
  const { db, id: adm } = await newAdmin(); made.push(adm);
  const { data: s } = await db.from('schools').insert({ name, slug, network: 'particular', grades: ['6-ano'], is_active: true }).select('id').single().throwOnError();
  schools.push(s!.id);
  if (withList) {
    const { data: l } = await db.from('school_lists').insert({ school_id: s!.id, school_year: 2027, grade: '6-ano', source_url: 'https://exemplo.test/lista', last_verified_at: '2026-12-28', is_published: true }).select('id').single().throwOnError();
    await db.from('list_items').insert([[`Ciências ${k}`, isbns[0]], [`Geografia ${k}`, isbns[1]], [`Contos ${k}`, null]].map(([title, isbn], position) => ({ list_id: l!.id, position, kind: 'livro', title, isbn, publisher: 'Editora Teste' }))).throwOnError();
  }
  return { id: s!.id as string, name, slug, isbns, k };
}
async function login(page: Page, u: User, to = '/') {
  await page.goto(`/entrar?volta=${encodeURIComponent(to)}`);
  await page.getByLabel('E-mail').fill(u.email); await page.getByLabel('Senha').fill('senha-de-teste');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(page).not.toHaveURL(/\/entrar/);
}
async function publish(page: Page, title: string, schoolId?: string) {
  await page.goto(`/anunciar?titulo=${encodeURIComponent(title)}&serie=6-ano${schoolId ? `&escola=${schoolId}` : ''}`);
  await page.locator('input[type=file]').setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: await cover() });
  await page.getByRole('radio', { name: /^Bom/ }).check(); await page.getByLabel('Preço (R$)').fill('30');
  await page.getByRole('button', { name: 'Publicar anúncio' }).click();
}
const noOverflow = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

test('convite com escola: mensagem, copiar link, uma vez por dia e contagem de quem entrou', async ({ page, context, browser }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const s = await school(), u = await user('Nome Secreto');
  await login(page, u);
  await publish(page, `Livro ${s.k}`, s.id);
  await expect(page).toHaveURL(/\/chamar$/);
  await expect(page.getByText('Pronto, seu livro está no ReLê!')).toBeVisible();
  await expect(page.getByText('0 de 2')).toBeVisible();
  await noOverflow(page);
  const wa = new URL((await page.getByRole('link', { name: 'Chamar no WhatsApp' }).getAttribute('href'))!);
  expect(wa.origin + wa.pathname).toBe('https://wa.me/');
  const text = wa.searchParams.get('text')!, link = text.match(/https?:\S+$/)![0];
  expect(text).toMatch(/^Oi! Acabei de anunciar um livro do Colégio de Teste \w+ no ReLê, um site de livro usado aqui de Niterói\. Se você tiver algum parado em casa, anuncia lá também, é de graça: http/);
  expect(link).toMatch(new RegExp(`/listas/${s.slug}\\?serie=6-ano&convite=[a-z0-9]{10}$`));
  expect(link).not.toMatch(/Secreto|5521|@/i);
  await page.getByRole('button', { name: 'Copiar link' }).click();
  await expect(page.getByText('Link copiado.')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(link);
  await context.route('https://wa.me/**', (r) => r.fulfill({ body: 'ok' }));
  const [popup] = await Promise.all([context.waitForEvent('page'), page.getByRole('link', { name: 'Chamar no WhatsApp' }).click()]);
  expect(popup.url()).toContain('wa.me'); await popup.close();
  await expect(page.getByText('0 de 2')).toBeVisible(); // clicar não conta como família
  await page.getByRole('link', { name: 'Ver meu anúncio' }).click();
  await expect(page.getByRole('heading', { name: `Livro ${s.k}` })).toBeVisible();

  // Segundo anúncio no mesmo dia: vai direto ao anúncio
  await publish(page, `Outro ${s.k}`, s.id);
  await expect(page).toHaveURL(/\/livro\//);

  // Duas famílias entram pelo link; uma confirma o e-mail em outro aparelho
  for (const n of [1, 2]) {
    const guest = await (await browser.newContext()).newPage();
    await guest.goto(link);
    await expect(guest).toHaveURL(new RegExp(`/listas/${s.slug}\\?serie=6-ano$`));
    await expect(guest.getByText('Nome Secreto')).toHaveCount(0);
    await guest.goto('/entrar?modo=cadastrar');
    const email = `${uid()}@teste.local`;
    await guest.getByLabel('Nome').fill(`Convidado ${n}`); await guest.getByLabel('E-mail').fill(email); await guest.getByLabel('Senha').fill('senha-de-teste'); await guest.getByRole('checkbox').check();
    await guest.getByRole('button', { name: 'Criar conta' }).click();
    await expect(guest.getByText('Enviamos um link de confirmação')).toBeVisible();
    await page.goto('/conta');
    await expect(page.getByText(`${n - 1} de 2`)).toBeVisible(); // ainda sem confirmar
    let url = '';
    await expect.poll(async () => { const { messages } = await (await fetch(`${MAIL}/api/v1/search?query=${encodeURIComponent(`to:${email}`)}`)).json(); if (!messages?.length) return false; url = (await (await fetch(`${MAIL}/api/v1/message/${messages[0].ID}`)).json()).HTML.match(/href="([^"]+verify[^"]+)"/)[1].replace(/&amp;/g, '&'); return true; }).toBe(true);
    const other = await (await browser.newContext()).newPage();
    await other.goto(url);
    await expect.poll(() => other.evaluate(() => Object.keys(localStorage).some((k) => k.includes('auth-token')))).toBe(true);
    made.push(await other.evaluate(() => JSON.parse(localStorage.getItem(Object.keys(localStorage).find((k) => k.endsWith('auth-token'))!)!).user.id));
    await other.context().close(); await guest.context().close();
    await page.goto('/conta');
    if (n === 1) await expect(page.getByText('1 de 2')).toBeVisible();
  }
  await expect(page.getByText('Você trouxe 2 famílias para o ReLê. Obrigado!')).toBeVisible();
  await page.goto('/meus-anuncios');
  await page.getByRole('link', { name: 'Chamar outra família' }).click();
  await expect(page.getByRole('heading', { name: 'Quer chamar mais alguém?' })).toBeVisible();
});

test('convite sem escola usa a página inicial, e "Agora não" leva ao anúncio', async ({ page }) => {
  const u = await user(), k = uid(), semLista = await school(false);
  await login(page, u);
  await publish(page, `Avulso ${k}`, semLista.id); // escola sem lista vale como sem escola
  await expect(page.locator('.invite-msg')).toHaveText(/um livro da escola no ReLê.*:\s*https?:\/\/[^/]+\/\?convite=[a-z0-9]{10}$/);
  await page.getByRole('button', { name: 'Agora não' }).click();
  await expect(page.getByRole('heading', { name: `Avulso ${k}` })).toBeVisible();
});

test('aviso pedido antes de entrar, livro aparece, e cancelar', async ({ page }) => {
  const s = await school(), u = await user(), seller = await user('Quem Vende');
  await page.goto(`/listas/${s.slug}?serie=6-ano`);
  await expect(page.getByRole('button', { name: 'Me avise quando aparecer' })).toHaveCount(2); // o terceiro livro não tem ISBN
  await noOverflow(page);
  await page.getByRole('button', { name: 'Me avise quando aparecer' }).first().click();
  await page.getByRole('dialog').getByRole('button', { name: 'Entrar' }).click();
  await page.getByLabel('E-mail').fill(u.email); await page.getByLabel('Senha').fill('senha-de-teste');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  const box = page.getByRole('dialog');
  await expect(box.getByRole('button', { name: 'Ligar aviso' })).toBeDisabled(); // precisa aceitar
  await box.getByRole('checkbox').check(); await box.getByRole('button', { name: 'Ligar aviso' }).click();
  await expect(page.getByRole('link', { name: 'Aviso ligado' })).toBeVisible();
  const l = await newListing(seller, { title: `Ciências ${s.k}`, isbn: s.isbns[0] });
  await page.goto('/conta');
  await page.getByRole('link', { name: 'Avisos (1)' }).click();
  await expect(page.getByRole('link', { name: /Apareceu por/ })).toHaveAttribute('href', `/livro/${l.slug}`);
  await page.getByRole('button', { name: 'Cancelar aviso' }).click();
  await expect(page.getByText('Nenhum aviso ligado')).toBeVisible();
});

test('vender vários: marca, confere erros, publica juntos e mostra o convite', async ({ page }) => {
  const png = await cover(), s = await school(), u = await user();
  await page.route('**/api/capa/*', (r) => (r.request().url().endsWith(s.isbns[0]) ? r.fulfill({ contentType: 'image/png', body: png }) : r.fulfill({ status: 404 })));
  await login(page, u, '/anunciar-varios');
  await page.getByLabel('Escola').selectOption({ label: s.name }); await page.getByLabel('Série que terminou').selectOption('6-ano');
  const row = (t: string) => page.locator('.many > li').filter({ hasText: `${t} ${s.k}` });
  for (const t of ['Ciências', 'Geografia']) await row(t).getByRole('checkbox').check();
  await expect(row('Ciências').getByText('Capa de catálogo')).toBeVisible(); await expect(row('Geografia').getByText('Sem capa')).toBeVisible();
  await noOverflow(page);
  await row('Ciências').getByLabel('Estado').selectOption('bom'); await row('Ciências').getByLabel('Preço (R$)').fill('40');
  await row('Geografia').getByLabel('Estado').selectOption('otimo'); await row('Geografia').getByLabel('Preço (R$)').fill('55,50');
  await page.getByRole('button', { name: 'Publicar 2 livros' }).click();
  await expect(row('Geografia').getByText('Não achamos a capa deste. Inclua uma foto.')).toBeVisible();
  await row('Geografia').locator('input[type=file]').setInputFiles({ name: 'g.png', mimeType: 'image/png', buffer: png });
  await page.getByRole('button', { name: 'Publicar 2 livros' }).click();
  await expect(page.getByText('Pronto, seus 2 livros estão no ReLê!')).toBeVisible();
  await expect(page.locator('.invite-msg')).toContainText(`/listas/${s.slug}?serie=6-ano&convite=`);
  const { data } = await service.from('listings').select('title, price_cents, condition, isbn, school_id, grade, status').eq('seller_id', u.id).order('price_cents');
  expect(data).toEqual([
    { title: `Ciências ${s.k}`, price_cents: 4000, condition: 'bom', isbn: s.isbns[0], school_id: s.id, grade: '6-ano', status: 'ativo' },
    { title: `Geografia ${s.k}`, price_cents: 5550, condition: 'otimo', isbn: s.isbns[1], school_id: s.id, grade: '6-ano', status: 'ativo' }]);
  await page.goto(`/anunciar-varios?escola=${s.slug}&serie=6-ano`);
  await expect(row('Ciências').getByRole('checkbox')).toBeDisabled();
});

test('início leva à lista, preço do novo com fonte e nome só para quem entrou', async ({ page }) => {
  const s = await school(), seller = await user('Vendedora Teste'), u = await user();
  const l = await newListing(seller, { title: `Ciências ${s.k}`, isbn: s.isbns[0], price_cents: 4000 });
  await service.from('new_prices').insert({ isbn: s.isbns[0], price_cents: 10000, store: 'Loja de Teste', url: 'https://exemplo.test/livro', checked_on: '2026-12-28' }).throwOnError();
  try {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Escolha a escola e a série' })).toBeVisible();
    await noOverflow(page);
    const pick = page.locator('.hero-pick'), busca = page.getByRole('searchbox');
    expect((await pick.boundingBox())!.y).toBeLessThan((await busca.boundingBox())!.y);
    await pick.getByLabel('Escola').selectOption(s.slug); await pick.getByLabel('Série').selectOption('6-ano'); await pick.getByRole('button', { name: 'Ver lista' }).click();
    await expect(page).toHaveURL(new RegExp(`/listas/${s.slug}\\?serie=6-ano`));
    await expect(page.getByText(/Novo: R\$\s100,00 na Loja de Teste, visto em 28\/12\/2026/)).toBeVisible();
    await expect(page.getByText(/Usado sai R\$\s60,00 mais barato/)).toBeVisible();
    await expect(page.getByText('Vendedora Teste')).toHaveCount(0);
    await page.getByRole('link', { name: /Encontrado: mesmo ISBN/ }).click();
    await expect(page.getByText('Entre na conta para ver quem anuncia')).toBeVisible(); await expect(page.getByText('Vendedora Teste')).toHaveCount(0);
    await expect(page.getByText(/na Loja de Teste/)).toBeVisible();
    await page.getByText('Entre na conta para ver quem anuncia').click();
    await page.getByLabel('E-mail').fill(u.email); await page.getByLabel('Senha').fill('senha-de-teste'); await page.getByRole('button', { name: 'Entrar', exact: true }).click();
    await expect(page).toHaveURL(new RegExp(l.slug)); await expect(page.getByText('Vendedora Teste')).toBeVisible();
    await page.goto('/'); await busca.fill(s.isbns[0]); await page.getByRole('button', { name: 'Buscar' }).click();
    await expect(page.getByRole('heading', { name: `Ciências ${s.k}` })).toBeVisible();
  } finally { await service.from('new_prices').delete().eq('isbn', s.isbns[0]); }
});
