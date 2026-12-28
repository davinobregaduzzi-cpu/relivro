import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { NewPrice } from '../components/NewPrice';
import { Failure, Field, Loading, useFeedback, useMeta } from '../components/ui';
import { sendAlerts, useListItems, useMyListings, useNewPrices, useSchool, useSchools, useSettings } from '../lib/api';
import { useAuth } from '../lib/auth';
import { categoryOf, findCover } from '../lib/bookInfo';
import { CONDITIONS, GRADES, NEIGHBORHOODS, gradeLabel } from '../lib/constants';
import { parseMoney, parseWhatsapp, plural, showWhatsapp } from '../lib/format';
import { PhotoError, removePhotos, uploadPhoto } from '../lib/images';
import { shouldInvite } from '../lib/invite';
import { db, errorText, run } from '../lib/supabase';
import type { ListItem, SchoolList } from '../lib/types';

const MAX = 6;
/** O que a pessoa informou de cada livro marcado. A capa de catálogo entra só se não houver foto. */
interface Row { id: string; condition: string; price: string; files: File[]; cover?: File | null; error?: string }

export default function PublishMany() {
  useMeta('Vender vários livros');
  const [params, setParams] = useSearchParams();
  const schools = useSchools();
  const slug = params.get('escola') ?? '', grade = params.get('serie') ?? '';
  const school = useSchool(slug);
  const target = schools.data?.filter((s) => s.lists.length);
  const lists = school.data?.lists ?? [];
  const grades = GRADES.filter((g) => lists.some((l) => l.grade === g.id));
  const options = lists.filter((l) => l.grade === grade).sort((a, b) => b.school_year - a.school_year || a.variant.localeCompare(b.variant));
  const list = options.find((l) => l.id === params.get('lista')) ?? options[0];
  if (schools.error) return <div className="wrap page"><Failure error={schools.error} retry={() => schools.refetch()} /></div>;
  if (schools.isPending) return <Loading />;
  return (
    <div className="wrap page form-page">
      <header><h1>Vender vários de uma vez</h1><p>Escolha a escola e a série que terminou, marque os livros que você tem e publique tudo junto.</p><p><Link to="/anunciar">Anunciar um livro só</Link></p></header>
      <div>
        <section className="part"><h2>Escola e série</h2>
          <div className="cols">
            <Field label="Escola" hint="Aparecem as escolas com lista publicada.">{(p) => <select {...p} value={slug} onChange={(e) => setParams(e.target.value ? { escola: e.target.value } : {}, { replace: true })}><option value="">Selecione a escola</option>{target!.map((s) => <option key={s.id} value={s.slug}>{s.name}</option>)}</select>}</Field>
            <Field label="Série que terminou">{(p) => <select {...p} value={grade} disabled={!grades.length} onChange={(e) => setParams({ escola: slug, serie: e.target.value }, { replace: true })}><option value="">Selecione a série</option>{grades.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}</select>}</Field>
          </div>
          {options.length > 1 && <Field label="Lista">{(p) => <select {...p} value={list.id} onChange={(e) => setParams({ escola: slug, serie: grade, lista: e.target.value }, { replace: true })}>{options.map((l) => <option key={l.id} value={l.id}>{l.school_year}{l.variant && `, ${l.variant}`}</option>)}</select>}</Field>}
        </section>
        {school.error ? <Failure error={school.error} retry={() => school.refetch()} /> : list && school.data && <Books key={list.id} list={list} schoolId={school.data.id} />}
      </div>
    </div>
  );
}

function Books({ list, schoolId }: { list: SchoolList; schoolId: string }) {
  const uid = useAuth().session!.user.id;
  const nav = useNavigate(), cache = useQueryClient();
  const { toast } = useFeedback();
  const items = useListItems(list.id), mine = useMyListings(), mail = useSettings().data?.alert_email;
  const contact = useQuery({ queryKey: ['contact', uid], queryFn: async () => (await db.from('profile_contacts').select('whatsapp').eq('user_id', uid).maybeSingle().throwOnError()).data?.whatsapp ?? '' });
  const [rows, setRows] = useState<Record<string, Row>>({});
  const [whats, setWhats] = useState<string>(), [place, setPlace] = useState('');
  const [bad, setBad] = useState(''), [busy, setBusy] = useState('');
  const form = useRef<HTMLFormElement>(null);
  const books = useMemo(() => items.data?.filter((i) => i.kind === 'livro') ?? [], [items.data]);
  const prices = useNewPrices(books.map((b) => b.isbn));
  const leaving = useRef(false);
  const chosen = books.filter((b) => rows[b.id]);
  // Fechar a aba sem querer perderia o que já foi preenchido
  useEffect(() => {
    if (!chosen.length) return;
    const h = (e: BeforeUnloadEvent) => { if (!leaving.current) e.preventDefault(); };
    addEventListener('beforeunload', h);
    return () => removeEventListener('beforeunload', h);
  }, [chosen.length]);
  if (items.isPending || mine.isPending) return <Loading label="Abrindo a lista" />;
  if (items.error || mine.error) return <Failure error={items.error ?? mine.error} retry={() => { items.refetch(); mine.refetch(); }} />;
  if (!books.length) return <p className="lead">Esta lista está só no documento oficial. <Link to="/anunciar">Anuncie um livro por vez</Link>.</p>;

  const phone = whats ?? (contact.data ? showWhatsapp(contact.data) : '');
  const already = (b: ListItem) => mine.data.some((l) => l.status === 'ativo' && (b.isbn ? l.isbn === b.isbn : l.title === b.title));
  const patch = (id: string, p: Partial<Row>) => setRows((x) => (x[id] ? { ...x, [id]: { ...x[id], ...p } } : x));
  const mark = async (b: ListItem, on: boolean) => {
    if (!on) return setRows(({ [b.id]: _, ...rest }) => rest);
    setRows((x) => ({ ...x, [b.id]: { id: crypto.randomUUID(), condition: '', price: '', files: [], cover: b.isbn ? undefined : null } }));
    if (b.isbn) { const cover = await findCover(b.isbn); patch(b.id, { cover }); }
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const whatsapp = parseWhatsapp(phone);
    let wrong = false;
    for (const b of chosen) {
      const r = rows[b.id], price = parseMoney(r.price);
      const error = !r.condition ? 'Escolha o estado.' : price === null || price > 200000 ? 'Informe um preço entre 0 e 2.000.' : !r.files.length && r.cover === undefined ? 'Ainda buscando a capa. Espere um instante.' : !r.files.length && !r.cover ? 'Não achamos a capa deste. Inclua uma foto.' : '';
      if (error) wrong = true;
      patch(b.id, { error });
    }
    setBad(whatsapp ? '' : 'Informe um celular com DDD, como (21) 91234-5678.');
    if (wrong || !whatsapp) { requestAnimationFrame(() => form.current?.querySelector('.field-bad')?.scrollIntoView({ block: 'center' })); return; }
    const done: string[] = [];
    try {
      setBusy('Preparando…');
      if (whatsapp !== contact.data) { await db.from('profile_contacts').upsert({ user_id: uid, whatsapp }).throwOnError(); cache.setQueryData(['contact', uid], whatsapp); }
      for (const [i, b] of chosen.entries()) {
        setBusy(`Publicando ${i + 1} de ${chosen.length}…`);
        const r = rows[b.id], paths: string[] = [];
        try {
          for (const file of r.files.length ? r.files : [r.cover!]) paths.push(await uploadPhoto(file, uid, r.id, !r.files.length));
          done.push(await run<string>(db.rpc('save_listing', { p_id: r.id, p_photos: paths, p_data: {
            title: b.title, author: b.author, publisher: b.publisher, isbn: b.isbn, edition: b.edition, category: categoryOf(b.title, [b.subject ?? ''], true), grade: list.grade,
            school_id: schoolId, condition: r.condition, price_cents: parseMoney(r.price), description: '', neighborhood: place } })));
          setRows(({ [b.id]: _, ...rest }) => rest);
        } catch (err) { await removePhotos(paths); patch(b.id, { error: err instanceof PhotoError ? err.message : errorText(err) }); }
      }
    } catch (err) { toast(errorText(err), true); }
    if (done.length) { if (mail) sendAlerts(); await cache.invalidateQueries(); }
    setBusy('');
    if (done.length < chosen.length) return toast(done.length ? `${plural(done.length, 'livro publicado', 'livros publicados')}. Veja o que faltou nos outros.` : 'Nenhum livro foi publicado. Veja os avisos e tente de novo.', true);
    leaving.current = true;
    if (await shouldInvite()) return nav('/chamar', { state: { slug: done[0], total: done.length } });
    toast(plural(done.length, 'livro publicado.', 'livros publicados.'));
    nav('/meus-anuncios');
  };

  return (
    <form ref={form} onSubmit={submit} noValidate>
      <section className="part"><h2>Quais destes você tem?</h2>
        <p className="notice">Esta é a lista de {list.school_year} do {gradeLabel(list.grade)}. Confira se o ISBN na contracapa do seu livro é o mesmo. Se for outro, <Link to="/anunciar">anuncie separado</Link>.</p>
        <ul className="many">{books.map((b) => { const r = rows[b.id], has = already(b); return (
          <li key={b.id} className={r?.error ? 'field-bad' : ''}>
            <label className="check"><input type="checkbox" checked={Boolean(r)} disabled={has || Boolean(busy)} onChange={(e) => void mark(b, e.target.checked)} /><span><strong>{b.title}</strong><small>{[b.publisher, b.isbn && `ISBN ${b.isbn}`].filter(Boolean).join(', ')}{has && ' Você já anunciou este.'}</small></span></label>
            {r && <div className="many-in">
              <Pic row={r} onFiles={(files) => patch(b.id, { files: files.slice(0, MAX), error: '' })} title={b.title} />
              <div>
                <div className="cols">
                  <Field label="Estado">{(p) => <select {...p} value={r.condition} onChange={(e) => patch(b.id, { condition: e.target.value, error: '' })}><option value="">Selecione</option>{Object.entries(CONDITIONS).map(([k, c]) => <option key={k} value={k}>{c.label}</option>)}</select>}</Field>
                  <Field label="Preço (R$)" hint="Use 0 para doar">{(p) => <input {...p} value={r.price} inputMode="decimal" maxLength={10} onChange={(e) => patch(b.id, { price: e.target.value, error: '' })} />}</Field>
                </div>
                {r.condition && <p className="quiet">{CONDITIONS[r.condition].label}: {CONDITIONS[r.condition].hint.toLowerCase()}.</p>}
                <NewPrice price={prices.data?.get(b.isbn ?? '')} />
              </div>
            </div>}
            {r?.error && <p className="field-note" role="alert">{r.error}</p>}
          </li>); })}</ul>
      </section>
      <section className="part"><h2>Contato e retirada</h2>
        <div className="cols">
          <Field label="Seu WhatsApp" error={bad} hint="Só pessoas com conta no ReLê conseguem vê-lo.">{(p) => <input {...p} type="tel" autoComplete="tel-national" value={phone} disabled={contact.isPending} onChange={(e) => { setWhats(e.target.value); setBad(''); }} />}</Field>
          <Field label="Bairro para retirada" optional>{(p) => <select {...p} value={place} onChange={(e) => setPlace(e.target.value)}><option value="">Combinar depois</option>{NEIGHBORHOODS.map((n) => <option key={n}>{n}</option>)}</select>}</Field>
        </div>
      </section>
      <button className="btn" disabled={!chosen.length || Boolean(busy)}>{busy || (chosen.length ? `Publicar ${plural(chosen.length, 'livro', 'livros')}` : 'Marque os livros que você tem')}</button>
    </form>
  );
}

function Pic({ row, onFiles, title }: { row: Row; onFiles(f: File[]): void; title: string }) {
  const file = row.files[0] ?? row.cover;
  const [url, setUrl] = useState('');
  useEffect(() => { if (!file) return setUrl(''); const u = URL.createObjectURL(file); setUrl(u); return () => URL.revokeObjectURL(u); }, [file]);
  return (
    <div className="many-pic">{url ? <img src={url} alt="" /> : <span className="cover-none">{row.cover === undefined ? 'Buscando capa…' : 'Sem capa'}</span>}
      <label className="linkish"><input className="sr" type="file" accept="image/*" multiple aria-label={`Fotos de ${title}`} onChange={(e) => { onFiles([...(e.target.files ?? [])].filter((f) => f.type.startsWith('image/') && f.size <= 25e6)); e.target.value = ''; }} />{row.files.length ? plural(row.files.length, 'foto sua', 'fotos suas') : 'Pôr foto sua'}</label>
      {url && !row.files.length && <small>Capa de catálogo</small>}</div>
  );
}
