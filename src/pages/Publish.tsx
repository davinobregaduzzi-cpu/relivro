import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Empty, Failure, Field, Loading, useFeedback, useMeta } from '../components/ui';
import { sendAlerts, useListing, useSchools, useSettings } from '../lib/api';
import { useAuth } from '../lib/auth';
import { CATEGORIES, CONDITIONS, NEIGHBORHOODS, STAGES, gradeLabel, gradesOf, type Stage } from '../lib/constants';
import { isbn13, money, parseMoney, parseWhatsapp, showWhatsapp } from '../lib/format';
import { findBook, findCover } from '../lib/bookInfo';
import { shouldInvite } from '../lib/invite';
import { PhotoError, isCatalog, removePhotos, uploadPhoto } from '../lib/images';
import { db, errorText, run, thumbUrl } from '../lib/supabase';
import type { Listing } from '../lib/types';

const MAX = 6;
type Photo = { key: string; path?: string; file?: File; url: string; catalog?: boolean };
const AUTO = ['title', 'author', 'publisher', 'category', 'grade'] as const;

export default function Publish() {
  const { slug } = useParams();
  return slug ? <Edit slug={slug} /> : <Editor key="novo" />;
}
function Edit({ slug }: { slug: string }) {
  const q = useListing(slug);
  const uid = useAuth().session!.user.id;
  if (q.isPending) return <Loading />;
  if (q.error) return <div className="wrap page"><Failure error={q.error} retry={() => q.refetch()} /></div>;
  if (!q.data || q.data.seller_id !== uid || q.data.status === 'removido') return <div className="wrap page"><Empty title="Você não pode editar este anúncio" action={{ to: '/meus-anuncios', label: 'Ver meus anúncios' }} /></div>;
  return <Editor key={q.data.id} listing={q.data} />;
}

function Editor({ listing }: { listing?: Listing }) {
  useMeta(listing ? 'Editar anúncio' : 'Anunciar livro');
  const uid = useAuth().session!.user.id;
  const { toast } = useFeedback();
  const nav = useNavigate();
  const cache = useQueryClient();
  const schools = useSchools(), mail = useSettings().data?.alert_email;
  const [params] = useSearchParams();
  const contact = useQuery({ queryKey: ['contact', uid], queryFn: async () => (await db.from('profile_contacts').select('whatsapp').eq('user_id', uid).maybeSingle().throwOnError()).data?.whatsapp ?? '' });
  const pre = (k: string) => params.get(k) ?? '';
  const [f, setF] = useState(() => ({
    title: listing?.title ?? pre('titulo'), author: listing?.author ?? pre('autor'), publisher: listing?.publisher ?? pre('editora'), isbn: listing?.isbn ?? pre('isbn'),
    edition: listing?.edition ?? pre('edicao'), category: listing?.category ?? 'didatico', grade: listing?.grade ?? pre('serie'), school_id: listing?.school_id ?? pre('escola'),
    condition: listing?.condition ?? '', price: listing ? (listing.price_cents / 100).toFixed(2).replace('.', ',') : '', description: listing?.description ?? '', neighborhood: listing?.neighborhood ?? '',
  }));
  const [whats, setWhats] = useState<string>();
  const [photos, setPhotos] = useState<Photo[]>(() => listing?.listing_photos.map((p) => ({ key: p.path, path: p.path, url: thumbUrl(p.path), catalog: isCatalog(p.path) })) ?? []);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState('');
  const form = useRef<HTMLFormElement>(null);
  const id = useMemo(() => listing?.id ?? crypto.randomUUID(), [listing]);
  const urls = useRef<string[]>([]);
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);

  // Preenche pelo ISBN só o que a pessoa ainda não escreveu
  const typed = useRef(new Set<string>(Object.entries(f).filter(([k, v]) => v && (listing || k !== 'category')).map(([k]) => k)));
  const [found, setFound] = useState('');
  const digits = f.isbn.replace(/[^\dXx]/g, '');
  const code = digits.length === 10 && /^97[89]/.test(digits) ? null : isbn13(f.isbn); // 13 números ainda sendo digitados
  const wrongIsbn = !code && (digits.length >= 13 || (digits.length === 10 && !/^97[89]/.test(digits)));
  const asked = useRef(listing?.isbn ?? null);
  useEffect(() => {
    if (!code || code === asked.current) return;
    let live = true;
    const t = setTimeout(async () => {
      setFound('Procurando o livro…');
      try {
        const b = await findBook(code);
        if (!live) return;
        asked.current = code;
        const fresh = AUTO.filter((k) => !typed.current.has(k));
        setF((x) => ({ ...x, ...Object.fromEntries(fresh.map((k) => [k, b?.[k] || (k === 'category' ? 'didatico' : '')])) }));
        setPhotos((x) => x.filter((p) => !p.catalog || p.path));
        if (!b) { setFound('Não encontramos este ISBN. Confira os números ou preencha os dados abaixo.'); return; }
        setErrors((x) => ({ ...x, ...Object.fromEntries(fresh.filter((k) => b[k]).map((k) => [k, ''])) }));
        const several = !b.grade && b.grades.length > 1 ? ` É usado em ${b.grades.map(gradeLabel).join(', ')}: escolha a série.` : '';
        const text = b.title ? `Encontramos “${b.title}”. Confira os dados antes de publicar.${several}` : 'Encontramos só a capa. Preencha os outros dados.';
        setFound(`${text} Buscando a capa…`);
        const file = await findCover(code);
        if (!live) return;
        setFound(file ? text : b.title ? `${text} Não achamos a capa: tire uma foto dela.` : 'Não encontramos este ISBN. Confira os números ou preencha os dados abaixo.');
        if (file) setPhotos((x) => { if (x.length) return x; const url = URL.createObjectURL(file); urls.current.push(url); return [{ key: crypto.randomUUID(), file, url, catalog: true }]; });
      } catch { if (live) setFound('A busca pelo ISBN não respondeu. Preencha os dados abaixo.'); }
    }, 400);
    return () => { live = false; clearTimeout(t); };
  }, [code]);

  const phone = whats ?? (contact.data ? showWhatsapp(contact.data) : '');
  const bind = (k: keyof typeof f) => ({ name: k, value: f[k], onChange: (e: { target: { value: string } }) => { const v = e.target.value; if (v) typed.current.add(k); else typed.current.delete(k); setF((x) => ({ ...x, [k]: v })); setErrors((x) => ({ ...x, [k]: '' })); } });

  const addFiles = (list: FileList | null) => {
    const files = [...(list ?? [])];
    const ok = files.filter((x) => x.type.startsWith('image/') && x.size <= 25e6);
    const room = MAX - photos.length;
    setErrors((e) => ({ ...e, photos: ok.length < files.length ? 'Alguns arquivos não são imagens ou passam de 25 MB.' : ok.length > room ? `O limite é de ${MAX} fotos.` : '' }));
    setPhotos([...photos, ...ok.slice(0, room).map((file) => { const url = URL.createObjectURL(file); urls.current.push(url); return { key: crypto.randomUUID(), file, url }; })]);
  };
  const makeCover = (i: number) => setPhotos([photos[i], ...photos.filter((_, k) => k !== i)]);

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    const price = parseMoney(f.price), whatsapp = parseWhatsapp(phone);
    const e: Record<string, string> = {};
    if (!photos.length) e.photos = 'Inclua pelo menos uma foto. A primeira vira a capa.';
    if (f.title.trim().length < 2) e.title = 'Escreva o título como está na capa.';
    if (f.isbn.trim() && !isbn13(f.isbn)) e.isbn = 'Este ISBN não é válido. Confira os números na contracapa.';
    if (!f.condition) e.condition = 'Escolha o estado do livro.';
    if (f.category === 'didatico' && !f.grade) e.grade = 'Livro didático precisa da série.';
    if (price === null || price > 200000) e.price = 'Informe um valor entre 0 e 2.000, como 35 ou 35,90.';
    if (!whatsapp) e.whatsapp = 'Informe um celular com DDD, como (21) 91234-5678.';
    setErrors(e);
    if (Object.keys(e).length) { requestAnimationFrame(() => (form.current?.querySelector('[aria-invalid], .field-bad input') as HTMLElement | null)?.focus()); return; }

    const uploaded: string[] = [];
    try {
      if (whatsapp !== contact.data) { await db.from('profile_contacts').upsert({ user_id: uid, whatsapp }).throwOnError(); cache.setQueryData(['contact', uid], whatsapp); }
      const paths: string[] = [];
      for (const [i, p] of photos.entries()) {
        if (p.path) { paths.push(p.path); continue; }
        setBusy(`Enviando foto ${i + 1} de ${photos.length}…`);
        const path = await uploadPhoto(p.file!, uid, id, p.catalog);
        uploaded.push(path); paths.push(path);
      }
      setBusy('Salvando…');
      const slug = await run<string>(db.rpc('save_listing', { p_id: id, p_data: { ...f, price_cents: price }, p_photos: paths }));
      const dropped = listing?.listing_photos.map((p) => p.path).filter((p) => !paths.includes(p)) ?? [];
      await removePhotos(dropped);
      await cache.invalidateQueries();
      if (mail) sendAlerts();
      if (!listing && await shouldInvite()) return nav('/chamar', { state: { slug } });
      toast(listing ? 'Alterações salvas.' : 'Anúncio publicado.');
      nav(`/livro/${slug}`, { state: { novo: !listing } });
    } catch (err) {
      await removePhotos(uploaded);
      toast(err instanceof PhotoError ? err.message : errorText(err), true);
    } finally { setBusy(''); }
  };

  return (
    <div className="wrap page form-page">
      <header><h1>{listing ? 'Editar anúncio' : 'Anunciar livro'}</h1><p>Comece pelo ISBN, na contracapa, perto do código de barras. Com ele, preenchemos os dados do livro e seu anúncio aparece nas listas das escolas que o pedem.</p>{!listing && <p>Tem mais de um? <Link to="/anunciar-varios">Vender vários de uma vez</Link></p>}
        <div className="preview" aria-hidden="true"><p>Como vai aparecer</p>{photos[0] ? <img className="cover" src={photos[0].url} alt="" /> : <span className="cover cover-none">Capa do livro</span>}<strong>{f.title || 'Título do livro'}</strong><span className="book-price">{parseMoney(f.price) === null ? 'R$' : money(parseMoney(f.price)!)}</span></div></header>
      <form ref={form} onSubmit={submit} noValidate>
        <section className="part"><h2>O livro</h2>
        <Field label="ISBN" optional error={errors.isbn} hint="10 ou 13 números">{(p) => <input {...p} {...bind('isbn')} inputMode="numeric" autoComplete="off" maxLength={20} />}</Field>
        <p className="isbn-found" role="status">{code ? found : wrongIsbn ? 'Este ISBN não confere. Compare os números com os da contracapa.' : ''}</p>
        <div className={errors.photos ? 'field field-bad' : 'field'}>
          <span className="label" id="fotos-l">Fotos</span>
          <div className="photo-row">
            {photos.map((p, i) => (
              <figure key={p.key}><img src={p.url} alt={`Foto ${i + 1}`} /><figcaption>{i === 0 ? <span>Capa</span> : <button type="button" className="linkish" onClick={() => makeCover(i)}>Usar como capa</button>}<button type="button" className="linkish" aria-label={`Tirar foto ${i + 1}`} onClick={() => setPhotos(photos.filter((x) => x.key !== p.key))}>Tirar</button></figcaption></figure>
            ))}
            {photos.length < MAX && <label className={photos.length ? 'photo-add' : 'photo-add photo-first'}><input type="file" accept="image/*" multiple aria-labelledby="fotos-l" aria-describedby="fotos-n" onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} /><span>Adicionar fotos</span></label>}
          </div>
          <p className="field-note" id="fotos-n">{errors.photos || (photos.length && photos.every((p) => p.catalog) ? 'Esta é a capa de catálogo e aparece marcada assim. Inclua fotos do seu exemplar para vender mais fácil.' : 'Até 6 fotos: capa, contracapa e páginas marcadas. A localização gravada na foto é apagada.')}</p>
        </div>
        <Field label="Título" error={errors.title}>{(p) => <input {...p} {...bind('title')} maxLength={200} />}</Field>
        <div className="cols">
          <Field label="Autor" optional>{(p) => <input {...p} {...bind('author')} maxLength={200} />}</Field>
          <Field label="Editora" optional>{(p) => <input {...p} {...bind('publisher')} maxLength={120} />}</Field>
          <Field label="Categoria">{(p) => <select {...p} {...bind('category')}>{Object.entries(CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>}</Field>
          <Field label="Série" optional={f.category !== 'didatico'} error={errors.grade}>{(p) => <select {...p} {...bind('grade')}><option value="">Selecione</option>{(Object.keys(STAGES) as Stage[]).map((s) => <optgroup key={s} label={STAGES[s]}>{gradesOf(s).map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}</optgroup>)}</select>}</Field>
          <Field label="Edição" optional hint="Exemplo: 3ª edição, 2023">{(p) => <input {...p} {...bind('edition')} maxLength={80} />}</Field>
        </div>
        <Field label="Escola em que foi usado" optional>{(p) => <select {...p} {...bind('school_id')}><option value="">Não informar</option>{schools.data?.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>}</Field>
        </section>
        <section className="part"><h2>Estado e preço</h2>
        <fieldset className={errors.condition ? 'field-bad' : ''}><legend>Estado de conservação</legend>
          <div className="conditions">{Object.entries(CONDITIONS).map(([k, c]) => <label key={k}><input type="radio" {...bind('condition')} value={k} checked={f.condition === k} /><span><strong>{c.label}</strong>{c.hint}</span></label>)}</div>
          {errors.condition && <p className="field-note">{errors.condition}</p>}
        </fieldset>
        <div className="cols">
          <Field label="Preço (R$)" error={errors.price} hint="Use 0 para doar">{(p) => <input {...p} {...bind('price')} inputMode="decimal" maxLength={10} />}</Field>
          <Field label="Bairro para retirada" optional>{(p) => <select {...p} {...bind('neighborhood')}><option value="">Combinar depois</option>{NEIGHBORHOODS.map((n) => <option key={n}>{n}</option>)}</select>}</Field>
        </div>
        <Field label="Descrição" optional hint="Conte sobre anotações, páginas soltas ou se acompanha caderno de atividades.">{(p) => <textarea {...p} {...bind('description')} rows={5} maxLength={1500} />}</Field>
        </section>
        <section className="part"><h2>Contato</h2>
        <Field label="Seu WhatsApp" error={errors.whatsapp} hint="Só pessoas com conta no ReLê conseguem vê-lo, ao clicar para falar com você.">{(p) => <input {...p} name="whatsapp" type="tel" autoComplete="tel-national" value={phone} disabled={contact.isPending} onBlur={() => { const n = parseWhatsapp(phone); if (n) setWhats(showWhatsapp(n)); }} onChange={(e) => { setWhats(e.target.value); setErrors({ ...errors, whatsapp: '' }); }} />}</Field>
        </section>
        <button className="btn" disabled={Boolean(busy)}>{busy || (listing ? 'Salvar alterações' : 'Publicar anúncio')}</button>
      </form>
    </div>
  );
}
