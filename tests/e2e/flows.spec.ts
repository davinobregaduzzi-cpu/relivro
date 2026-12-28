import { expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';
import { newAdmin, newListing, newUser, service, type User } from '../db/helpers';

// Mailpit recebe os e-mails do Supabase local (8025 aqui, 54324 no `supabase start`).
const MAIL = process.env.MAILPIT_URL ?? 'http://127.0.0.1:54324';
const photo = async (color: string) => ({ name: `${color}.png`, mimeType: 'image/png', buffer: await sharp({ create: { width: 1800, height: 2400, channels: 3, background: color } }).png().toBuffer() });
const id = () => crypto.randomUUID().slice(0, 8);
/** ISBN válido e só deste teste: o banco local guarda anúncios de outras rodadas. */
const newIsbn = () => {
  const d = `979${String(Math.floor(Math.random() * 1e9)).padStart(9, '0')}`;
  return d + ((10 - ([...d].reduce((a, c, i) => a + Number(c) * (i % 2 ? 3 : 1), 0) % 10)) % 10);
};

async function mailLink(to: string): Promise<string> {
  for (let i = 0; i < 40; i++) {
    const { messages } = await (await fetch(`${MAIL}/api/v1/search?query=${encodeURIComponent(`to:${to}`)}`)).json();
    if (messages?.length) { const m = await (await fetch(`${MAIL}/api/v1/message/${messages[0].ID}`)).json(); return m.HTML.match(/href="([^"]+verify[^"]+)"/)[1].replace(/&amp;/g, '&'); }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('E-mail não chegou');
}
async function login(page: Page, u: User, to = '/') {
  await page.goto(`/entrar?volta=${encodeURIComponent(to)}`);
  await page.getByLabel('E-mail').fill(u.email);
  await page.getByLabel('Senha').fill('senha-de-teste');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`${to.replace(/[/?]/g, '\\$&')}$`));
}
test.beforeEach(({ page }) => { page.on('pageerror', (e) => { throw e; }); });

test('cadastro, confirmação por e-mail, saída e recuperação de senha', async ({ page }) => {
  const email = `${id()}@teste.local`;
  await page.goto('/entrar?modo=cadastrar&volta=/conta');
  await page.getByLabel('Nome').fill('Família Teste');
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Senha').fill('primeira-senha');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Criar conta' }).click();
  await expect(page.getByText('Enviamos um link de confirmação')).toBeVisible();
  await page.goto(await mailLink(email));
  await expect(page.getByRole('heading', { name: 'Minha conta' })).toBeVisible();
  await expect(page.getByLabel('Nome')).toHaveValue('Família Teste');

  await page.evaluate(() => localStorage.clear());
  await fetch(`${MAIL}/api/v1/messages`, { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ IDs: (await (await fetch(`${MAIL}/api/v1/search?query=${encodeURIComponent(`to:${email}`)}`)).json()).messages.map((m: { ID: string }) => m.ID) }) });
  await page.goto('/entrar');
  await page.getByRole('button', { name: 'Esqueci a senha' }).click();
  await page.getByLabel('E-mail').fill(email);
  await page.waitForTimeout(1100); // intervalo mínimo entre e-mails
  await page.getByRole('button', { name: 'Enviar link' }).click();
  await expect(page.getByText('link para criar uma nova senha')).toBeVisible();
  await page.goto(await mailLink(email));
  await page.getByLabel('Nova senha', { exact: true }).fill('segunda-senha');
  await page.getByLabel('Repita a nova senha').fill('segunda-senha');
  await page.getByRole('button', { name: 'Salvar senha' }).click();
  await expect(page.getByText('Senha alterada.')).toBeVisible();

  await page.evaluate(() => localStorage.clear());
  await page.goto('/entrar?volta=/conta');
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Senha').fill('primeira-senha');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(page.getByRole('alert')).toHaveText('E-mail ou senha incorretos.');
  await page.getByLabel('Senha').fill('segunda-senha');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Minha conta' })).toBeVisible();
});

test('entrar com link por e-mail, sem senha e sem criar conta nova', async ({ page }) => {
  const user = await newUser('Clara Link'), stranger = `${id()}@teste.local`;
  const ask = async (email: string) => {
    await page.goto('/entrar?volta=/conta');
    await page.getByLabel('E-mail').fill(email);
    await page.getByRole('button', { name: 'Receber link por e-mail' }).click();
    await expect(page.getByLabel('E-mail')).toHaveValue(email);
    await page.getByRole('button', { name: 'Enviar link' }).click();
    await expect(page.getByText(`Se houver uma conta com ${email}`)).toBeVisible();
  };
  await ask(stranger);
  await ask(user.email);
  const link = await mailLink(user.email);
  await page.goto(link);
  await expect(page.getByRole('heading', { name: 'Minha conta' })).toBeVisible();
  await expect(page.getByLabel('Nome')).toHaveValue('Clara Link');
  const { total } = await (await fetch(`${MAIL}/api/v1/search?query=${encodeURIComponent(`to:${stranger}`)}`)).json().then((r) => ({ total: r.messages.length }));
  expect(total).toBe(0);
  await page.evaluate(() => localStorage.clear());
  await page.goto(link); // só vale uma vez
  await expect(page.getByRole('alert')).toContainText('venceu ou já foi usado');
});

test('botão do Google leva ao Google com o retorno do Supabase', async ({ page }) => {
  let asked = '';
  page.on('request', (r) => { if (!asked && r.url().startsWith('https://accounts.google.com/')) asked = decodeURIComponent(r.url()); });
  await page.goto('/entrar?volta=/favoritos');
  await page.getByRole('button', { name: 'Continuar com Google' }).click();
  await expect.poll(() => asked).toContain('/auth/v1/callback');
  expect(asked).toContain('client_id=');
});

test('botão do Google some quando o provedor está desativado', async ({ page }) => {
  await page.route('**/auth/v1/settings', (r) => r.fulfill({ json: { external: { google: false } }, headers: { 'Access-Control-Allow-Origin': '*' } }));
  const settings = page.waitForResponse('**/auth/v1/settings');
  await page.goto('/entrar');
  await settings;
  await expect(page.getByRole('button', { name: 'Entrar', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continuar com Google' })).toHaveCount(0);
});

test('publicar com fotos, editar, pausar, vender, reativar e excluir', async ({ page }) => {
  const u = await newUser('Vendedora', ''), title = `Matemática Teste ${id()}`;
  await login(page, u, '/anunciar');
  await page.getByRole('button', { name: 'Publicar anúncio' }).click();
  await expect(page.getByText('Inclua pelo menos uma foto')).toBeVisible();
  await expect(page.getByText('Escolha o estado do livro.')).toBeVisible();
  await page.locator('input[type=file]').setInputFiles([await photo('navy'), await photo('red')]);
  await page.getByLabel('Título').fill(title);
  await page.getByLabel('ISBN').fill('9780000000001');
  await page.getByLabel('Série').selectOption('6-ano');
  await page.getByRole('radio', { name: /Ótimo/ }).check();
  await page.getByLabel('Preço').fill('45,90');
  await page.getByLabel('Seu WhatsApp').fill('21 91234-5678');
  await page.getByRole('button', { name: 'Publicar anúncio' }).click();
  await expect(page.getByText('Este ISBN não é válido')).toBeVisible();
  await page.route('**/api/isbn/*', (r) => r.fulfill({ status: 404, json: {} }));
  await page.getByLabel('ISBN').fill('0-306-40615-2');
  await page.getByRole('button', { name: 'Publicar anúncio' }).click();
  await page.getByRole('link', { name: 'Ver meu anúncio' }).click(); // a tela de convite vem antes
  await expect(page).toHaveURL(/\/livro\/matematica-teste-/);
  await expect(page.getByText('R$ 45,90')).toBeVisible();
  await expect(page.getByText('9780306406157')).toBeVisible();
  const main = page.getByRole('img', { name: `Foto 1 do livro ${title}` });
  await expect.poll(() => main.evaluate((i: HTMLImageElement) => i.naturalHeight)).toBe(1400); // reduzida de 2400
  await page.getByRole('button', { name: 'Ver foto 2' }).click();
  await expect(page.getByRole('img', { name: 'Foto 2 do livro' })).toBeVisible();
  const { data: files } = await service.storage.from('fotos').list(`${u.id}/${(await service.from('listings').select('id').eq('seller_id', u.id).single()).data!.id}`);
  expect(files).toHaveLength(4); // duas fotos e duas miniaturas

  await page.getByRole('button', { name: 'Marcar como vendido' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Marcar como vendido' }).click();
  await expect(page.getByText('Este livro foi vendido')).toBeVisible();
  const search = await u.db.rpc('search_listings', { p_query: title });
  expect(search.data).toEqual([]); // vendido sai da busca
  await page.getByRole('button', { name: 'Reativar anúncio' }).click();
  await expect(page.getByText('Este livro foi vendido')).toBeHidden();

  await page.getByRole('link', { name: 'Editar anúncio' }).click();
  await page.getByLabel('Preço').fill('40');
  await page.getByRole('button', { name: 'Tirar foto 2' }).click();
  await page.getByRole('button', { name: 'Salvar alterações' }).click();
  await expect(page.getByText('R$ 40,00')).toBeVisible();

  await page.goto('/meus-anuncios');
  await page.getByRole('button', { name: 'Pausar' }).click();
  await expect(page.getByText('Anúncio pausado.')).toBeVisible();
  await page.getByRole('button', { name: 'Reativar' }).click();
  await page.getByRole('button', { name: 'Marcar como vendido' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Marcar como vendido' }).click();
  await expect(page.getByText('Livro marcado como vendido.')).toBeVisible();
  await page.getByRole('button', { name: 'Excluir' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Cancelar' }).click();
  await expect(page.getByRole('link', { name: title })).toBeVisible();
  await page.getByRole('button', { name: 'Excluir' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Excluir anúncio' }).click();
  await expect(page.getByText('Você ainda não anunciou')).toBeVisible();
  const left = await service.storage.from('fotos').list(u.id);
  expect(left.data?.filter((f) => f.id)).toEqual([]);
});

test('buscar, filtrar, ordenar, favoritar, chamar no WhatsApp, compartilhar e denunciar', async ({ page, context }) => {
  const seller = await newUser('Carla Vende'), buyer = await newUser('Bruno Compra'), k = `k${id()}`;
  await newListing(seller, { title: `Barato ${k}`, price_cents: 1000, grade: '6-ano', condition: 'usado' });
  const caro = await newListing(seller, { title: `Caro ${k}`, price_cents: 9000, grade: '7-ano', condition: 'novo', author: 'Autora Única' });
  await page.goto('/');
  await page.getByRole('searchbox').fill(k);
  await page.getByRole('button', { name: 'Buscar' }).click();
  await expect(page.getByText(`2 livros para “${k}”`)).toBeVisible();
  await page.getByLabel('Ordenar por').selectOption('maior-preco');
  await expect(page.locator('.book h3').first()).toHaveText(`Caro ${k}`);
  const filtros = page.getByRole('button', { name: /^Filtros/ });
  if (await filtros.isVisible()) await filtros.click();
  await page.getByRole('button', { name: '7º ano' }).click();
  await expect(page.getByText(`1 livro para “${k}”`)).toBeVisible();
  await page.getByRole('button', { name: 'Limpar filtros' }).click();
  await page.getByLabel('Preço máximo').fill('20');
  await page.getByRole('button', { name: 'Aplicar' }).click();
  await expect(page.locator('.book h3')).toHaveText([`Barato ${k}`]);

  await login(page, buyer, `/livro/${caro.slug}`);
  await page.getByRole('button', { name: 'Favoritar' }).click();
  await expect(page.getByRole('button', { name: 'Nos favoritos', exact: true })).toBeVisible();
  let wa = '';
  await context.route('https://wa.me/**', (r) => { wa = r.request().url(); return r.fulfill({ body: 'ok' }); });
  await page.getByRole('button', { name: 'Chamar no WhatsApp' }).click();
  await expect.poll(() => wa).toContain('https://wa.me/5521912345678?text=');
  expect(decodeURIComponent(wa)).toContain(`Caro ${k}`);
  await page.evaluate(() => { Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }); Object.defineProperty(navigator, 'clipboard', { value: { writeText: (t: string) => { (window as never as { copied: string }).copied = t; return Promise.resolve(); } }, configurable: true }); });
  await page.getByRole('button', { name: 'Compartilhar' }).click();
  await expect(page.getByText('Link copiado.')).toBeVisible();
  expect(await page.evaluate(() => (window as never as { copied: string }).copied)).toContain(`/livro/${caro.slug}`);
  await page.getByRole('button', { name: 'Denunciar anúncio' }).click();
  await page.getByLabel('Preço enganoso').check();
  await page.getByRole('button', { name: 'Enviar denúncia' }).click();
  await expect(page.getByText('Denúncia enviada.')).toBeVisible();
  await page.goto('/favoritos');
  await expect(page.locator('.book h3')).toHaveText([`Caro ${k}`]);
});

test('admin publica lista, visitante vê correspondência e status', async ({ page, browser }) => {
  const admin = await newAdmin(), seller = await newUser('Dora Vende'), k = id(), isbn = newIsbn();
  const { data: s } = await service.from('schools').insert({ slug: `escola-teste-${k}`, name: `Escola Teste ${k}`, network: 'particular', grades: ['6-ano', '7-ano'] }).select('id').single().throwOnError();
  try {
    const exact = await newListing(seller, { title: `Livro Exato ${k}`, isbn, price_cents: 2500 });
    await newListing(seller, { title: `Livro Parecido ${k}`, price_cents: 1500 });
    await login(page, admin, `/admin/escolas/${s!.id}`);
    await page.getByLabel('Ano letivo').fill('2026');
    await page.getByRole('combobox', { name: 'Série' }).selectOption('6-ano');
    await page.getByRole('button', { name: 'Criar lista' }).click();
    await page.getByText('Colar de uma planilha').click();
    await page.getByLabel('Linhas da planilha').fill(`titulo;isbn;tipo\nLivro Exato ${k};${isbn};livro\nLivro Parecido ${k};;livro\nLivro Ausente ${k};;livro\nCaderno;;material`);
    await page.getByRole('button', { name: 'Conferir' }).click();
    await page.getByRole('button', { name: 'Adicionar 4 itens' }).click();
    await page.getByRole('button', { name: 'Salvar itens' }).click();
    await expect(page.getByText('Itens salvos.')).toBeVisible();
    await page.getByLabel('Publicada no site').check();
    await page.getByRole('button', { name: 'Salvar lista' }).click();
    await expect(page.getByText('Para publicar, informe o link oficial')).toBeVisible();
    await page.getByLabel('Link do documento oficial').fill('https://escola.exemplo/lista.pdf');
    await page.getByLabel('Conferida em').fill('2026-12-22');
    await page.getByLabel('Publicada no site').check();
    await page.getByRole('button', { name: 'Salvar lista' }).click();
    await expect(page.getByText('Lista salva.')).toBeVisible();

    const visitor = await browser.newPage();
    await visitor.goto('/listas');
    await visitor.getByLabel('Escola', { exact: true }).selectOption({ label: `Escola Teste ${k}` });
    await visitor.getByLabel('Série').selectOption('6-ano');
    await visitor.getByRole('button', { name: 'Ver lista' }).click();
    await expect(visitor.getByText('Estas listas são de 2026, não de 2027.')).toBeVisible();
    await expect(visitor.getByText('2 de 3 livros têm anúncio')).toBeVisible();
    await expect(visitor.getByText('Encontrado: mesmo ISBN').first()).toBeVisible();
    await expect(visitor.getByText('Confirme a edição')).toBeVisible();
    await expect(visitor.getByText('Indisponível no momento')).toBeVisible();
    await expect(visitor.getByText('R$ 25,00').first()).toBeVisible();
    await visitor.getByRole('link', { name: new RegExp(`Livro Exato ${k}`) }).click();
    await expect(visitor).toHaveURL(new RegExp(exact.slug));
    await visitor.close();
  } finally { await service.from('schools').delete().eq('id', s!.id); }
});

test('admin remove anúncio denunciado; usuário comum não entra no painel', async ({ page, browser }) => {
  const admin = await newAdmin(), seller = await newUser('Eva Vende'), other = await newUser('Fábio'), k = id();
  const l = await newListing(seller, { title: `Proibido ${k}` });
  await other.db.from('reports').insert({ listing_id: l.id, reason: 'improprio' }).throwOnError();
  await login(page, admin, '/admin/denuncias');
  await page.getByRole('listitem').filter({ hasText: `Proibido ${k}` }).getByRole('button', { name: 'Remover anúncio' }).click();
  await page.getByLabel('Motivo').fill('Fere os termos');
  await page.getByRole('dialog').getByRole('button', { name: 'Remover anúncio' }).click();
  await expect(page.getByText('Anúncio removido.')).toBeVisible();
  for (const [path, title] of [['', 'Visão geral'], ['/anuncios', 'Anúncios'], ['/usuarios', 'Usuários'], ['/escolas', 'Escolas e listas'], ['/sugestoes', 'Sugestões de lista'], ['/mensagens', 'Mensagens'], ['/ajustes', 'Ajustes']]) {
    await page.goto(`/admin${path}`);
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  }
  const p2 = await browser.newPage();
  await login(p2, other, '/admin');
  await expect(p2.getByText('Área restrita à administração')).toBeVisible();
  await p2.close();
});

test('mensagem de contato chega ao banco', async ({ page }) => {
  const subject = `Assunto ${id()}`;
  await page.goto('/contato');
  await page.getByLabel('Nome').fill('Gabi');
  await page.getByLabel('E-mail').fill(`${id()}@teste.local`);
  await page.getByLabel('Assunto').fill(subject);
  await page.getByLabel('Mensagem').fill('Gostaria de tirar uma dúvida.');
  await page.getByRole('button', { name: 'Enviar mensagem' }).click();
  await expect(page.getByText('Mensagem enviada.')).toBeVisible();
  expect((await service.from('contact_messages').select('id').eq('subject', subject)).data).toHaveLength(1);
});

test('páginas públicas não estouram a largura e rotas têm SEO', async ({ page, request }) => {
  const u = await newUser('Helena'), l = await newListing(u, { title: `Aspas "<b>" ${id()}` });
  for (const path of ['/', '/livros', '/listas', '/contato', '/termos', '/privacidade', '/entrar', `/livro/${l.slug}`, `/vendedor/${u.id}`, '/nao-existe']) {
    await page.goto(path);
    await expect(page.locator('h1, .empty h2').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0);
  }
  const html = await (await request.get(`/livro/${l.slug}`)).text();
  expect(html).toContain('og:url');
  expect(html).toMatch(/<title>Aspas "&lt;b&gt;"/);
  expect((await request.get('/livro/nao-existe-123')).status()).toBe(404);
  expect(await (await request.get('/sitemap.xml')).text()).toContain(l.slug);
});

test('no celular: barra de atalhos, filtros em tela cheia e WhatsApp sempre à vista', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Só no celular');
  const seller = await newUser('Paula Vende'), buyer = await newUser('Igor Compra'), k = `m${id()}`;
  const book = await newListing(seller, { title: `Celular ${k}`, price_cents: 5000, grade: '7-ano' });
  await page.goto('/');
  const bar = page.getByRole('navigation', { name: 'Atalhos' });
  await bar.getByRole('link', { name: 'Listas' }).click();
  await expect(page.getByRole('heading', { name: 'Listas escolares de Niterói' })).toBeVisible();
  await page.goto(`/livros?q=${k}`);
  await page.getByRole('button', { name: 'Filtros', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Fechar' })).toBeFocused();
  await page.getByLabel('Preço máximo').fill('40'); // vale mesmo sem tocar em Aplicar
  await page.getByRole('button', { name: /^Mostrar/ }).click();
  await expect(page.getByText(`0 livros para “${k}”`)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Fechar' })).toBeHidden();
  await login(page, buyer, `/livro/${book.slug}`);
  await expect(page.getByRole('button', { name: 'Chamar no WhatsApp' })).toBeInViewport({ ratio: 1 });
  await expect(bar).toBeHidden();
});

test('etapas, filtros ativos, busca pelo cabeçalho, "como funciona" e sair', async ({ page, isMobile }) => {
  const u = await newUser('Nina Vende'), k = `e${id()}`;
  await newListing(u, { title: `Sexto ${k}`, grade: '6-ano' });
  await newListing(u, { title: `Primeiro ${k}`, grade: '1-ano' });
  await page.goto('/contato');
  await page.getByRole('link', { name: 'Ir para a busca de livros' }).click();
  await expect(page.getByRole('searchbox')).toBeFocused();
  await page.getByRole('searchbox').fill(k);
  await page.keyboard.press('Enter');
  await expect(page.getByText(`2 livros para “${k}”`)).toBeVisible();
  await page.getByRole('button', { name: 'Fundamental II', exact: true }).click();
  await expect(page.locator('.book h3')).toHaveText([`Sexto ${k}`]);
  await page.goto(`/livros?q=${k}&serie=1-ano&min=10`);
  await expect(page.locator('.book h3')).toHaveText([`Primeiro ${k}`]);
  await page.getByRole('button', { name: 'Tirar filtro: 1º ano' }).click();
  await expect(page.getByText(`2 livros para “${k}”`)).toBeVisible();
  await page.getByRole('button', { name: /^Filtros/ }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Fechar' })).toBeHidden();
  await page.getByRole('contentinfo').getByRole('link', { name: 'Como funciona' }).click();
  await expect(page.getByText('Encontre ou anuncie')).toBeInViewport();
  await login(page, u, '/conta');
  if (isMobile) { await page.getByRole('button', { name: 'Menu' }).click(); await page.getByRole('navigation', { name: 'Mais opções' }).getByRole('button', { name: 'Sair' }).click(); }
  else await page.getByRole('navigation', { name: 'Sua conta' }).getByRole('button', { name: 'Sair' }).click();
  await expect(page.getByRole('link', { name: 'Entrar', exact: true }).first()).toBeVisible();
});

test('ISBN preenche os dados e a capa, sem apagar o que a pessoa escreveu', async ({ page }) => {
  const u = await newUser('Iara Vende'), admin = await newAdmin(), k = id();
  const listed = newIsbn(), known = newIsbn(), unknown = newIsbn();
  const { data: s } = await service.from('schools').insert({ slug: `escola-isbn-${k}`, name: `Escola ISBN ${k}`, network: 'particular', grades: ['7-ano'] }).select('id').single().throwOnError();
  try {
    const { data: l } = await admin.db.from('school_lists').insert({ school_id: s!.id, school_year: 2027, grade: '7-ano', is_published: true, source_url: 'https://escola.exemplo/lista.pdf', last_verified_at: '2026-12-22' }).select('id').single().throwOnError();
    await admin.db.rpc('admin_replace_items', { p_list: l!.id, p_items: [{ kind: 'livro', title: `Ciências da Lista ${k}`, publisher: 'Editora da Lista', isbn: listed, subject: 'Ciências' }] }).throwOnError();
    await page.route('**/api/isbn/*', (r) => r.request().url().endsWith(known)
      ? r.fulfill({ json: { title: `Dom Casmurro ${k}`, author: 'Machado de Assis', publisher: 'Ática', subjects: ['Literatura brasileira'] } })
      : r.fulfill({ status: 404, json: {} }));
    await page.route('**/api/capa/*', async (r) => r.request().url().endsWith(known)
      ? r.fulfill({ contentType: 'image/png', body: (await photo('teal')).buffer })
      : r.fulfill({ status: 404, json: {} }));
    await login(page, u, '/anunciar');
    const field = (n: string) => page.getByRole('textbox', { name: n });

    await field('ISBN').fill(known.replace(/^(...)(..)(.*)(.)$/, '$1-$2-$3-$4'));
    await expect(page.getByText(`Encontramos “Dom Casmurro ${k}”`)).toBeVisible();
    await expect(field('Título')).toHaveValue(`Dom Casmurro ${k}`);
    await expect(field('Autor')).toHaveValue('Machado de Assis');
    await expect(page.getByLabel('Categoria')).toHaveValue('literatura');
    await expect(page.getByRole('img', { name: 'Foto 1' })).toBeVisible();

    // Outro livro: troca o que veio da busca, sai a capa anterior e fica o que a pessoa escreveu
    await field('Autor').fill('Autora que eu escrevi');
    await field('ISBN').fill(listed);
    await expect(field('Título')).toHaveValue(`Ciências da Lista ${k}`);
    await expect(field('Editora')).toHaveValue('Editora da Lista');
    await expect(field('Autor')).toHaveValue('Autora que eu escrevi');
    await expect(page.getByLabel('Série')).toHaveValue('7-ano');
    await expect(page.getByLabel('Categoria')).toHaveValue('didatico');
    await expect(page.getByRole('img', { name: 'Foto 1' })).toBeHidden();
    await expect(page.getByText('Não achamos a capa')).toBeVisible();

    await field('ISBN').fill(unknown);
    await expect(page.getByText('Não encontramos este ISBN')).toBeVisible();
    await expect(field('Título')).toHaveValue('');

    await field('ISBN').fill(known);
    await expect(page.getByRole('img', { name: 'Foto 1' })).toBeVisible();
    await page.getByRole('radio', { name: /Ótimo/ }).check();
    await page.getByLabel('Preço').fill('20');
    await page.getByRole('button', { name: 'Publicar anúncio' }).click();
    await page.getByRole('link', { name: 'Ver meu anúncio' }).click(); // a tela de convite vem antes
  await expect(page).toHaveURL(/\/livro\/dom-casmurro-/);
    await expect(page.getByText('Capa de catálogo, não é foto do exemplar.')).toBeVisible();
  } finally { await service.from('schools').delete().eq('id', s!.id); }
});

test('favorito pedido antes de entrar fica guardado na volta do login', async ({ page }) => {
  const [seller, buyer] = await Promise.all([newUser('Vera Vende'), newUser('Caio Compra')]);
  const book = await newListing(seller, { title: `Guardado ${id()}` });
  await page.goto(`/livro/${book.slug}`);
  await page.getByRole('button', { name: 'Favoritar' }).click();
  await page.getByLabel('E-mail').fill(buyer.email);
  await page.getByLabel('Senha').fill('senha-de-teste');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Nos favoritos', exact: true })).toBeVisible();
});

test('busca com erro de digitação, preço que não se perde e saída quando não há livro', async ({ page }) => {
  const k = id().replace(/\d/g, 'x'), seller = await newUser('Téo Vende');
  await newListing(seller, { title: `Matemática ${k}`, price_cents: 3000 });
  await page.goto(`/livros?q=${encodeURIComponent(`matmeatica ${k}`)}`);
  await expect(page.getByText('Estes são os mais parecidos')).toBeVisible();
  await expect(page.getByRole('heading', { name: `Matemática ${k}` })).toBeVisible();

  await page.getByRole('button', { name: /^Filtros/ }).click();
  await page.getByLabel('Preço máximo').fill('20 reais');
  await page.getByRole('button', { name: '9º ano', exact: true }).click();
  await expect(page).toHaveURL(/serie=9-ano/);
  await expect(page.getByLabel('Preço máximo')).toHaveValue('20 reais');
  await page.getByRole('button', { name: /^Mostrar/ }).click();
  await expect(page).toHaveURL(/max=20/);
  await page.getByRole('button', { name: 'Limpar filtros' }).last().click();
  await expect(page.getByRole('heading', { name: `Matemática ${k}` })).toBeVisible();

  await page.goto('/livros?q=zzqqwwyyxx');
  await expect(page.getByRole('heading', { name: 'Este livro ainda não está à venda' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ver a lista da escola' })).toBeVisible();
});

test('letra em 160% não estoura a tela estreita', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const path of ['/', '/listas', '/livros', '/privacidade']) {
    await page.goto(path);
    await page.evaluate(() => { document.documentElement.style.fontSize = '160%'; });
    await page.waitForLoadState('networkidle');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(1);
  }
});
