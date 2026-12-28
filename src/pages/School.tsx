import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { AlertButton } from '../components/AlertButton';
import { NewPrice } from '../components/NewPrice';
import { ShareWhats } from '../components/ShareWhats';
import { SuggestList } from '../components/SuggestList';
import { Empty, Failure, Loading, useMeta } from '../components/ui';
import { listState, track, useListItems, useMatches, useNewPrices, useSchool, useSettings, type NewPriceRow } from '../lib/api';
import { CONDITIONS, GRADES, NETWORKS, STAGES, gradeLabel, type Stage } from '../lib/constants';
import { date, money, plural } from '../lib/format';
import { thumbUrl } from '../lib/supabase';
import type { ListItem, Match, School, SchoolList } from '../lib/types';

export default function SchoolPage() {
  const { slug = '' } = useParams();
  const q = useSchool(slug), settings = useSettings();
  const s = q.data;
  useMeta(s ? `Lista escolar: ${s.name}` : 'Escola', s ? `Lista de livros e materiais do ${s.name}, em Niterói, com os livros usados disponíveis no ReLê.` : undefined);
  const err = q.error ?? settings.error;
  if (err) return <div className="wrap page"><Failure error={err} retry={() => { q.refetch(); settings.refetch(); }} /></div>;
  if (q.isPending || settings.isPending) return <Loading />;
  if (!s) return <div className="wrap page"><Empty title="Escola não encontrada" action={{ to: '/listas', label: 'Ver todas as escolas' }} /></div>;
  return <View s={s} target={settings.data!.target_school_year} />;
}

function View({ s, target }: { s: School & { lists: SchoolList[] }; target: number }) {
  const [params, setParams] = useSearchParams();
  const { state, year } = listState(s, s.lists, target);
  const wanted = params.get('serie') ?? '';
  const gradesWithList = GRADES.filter((g) => s.lists.some((l) => l.grade === g.id));
  const known = GRADES.filter((g) => s.grades.includes(g.id) || gradesWithList.includes(g));
  const grade = known.some((g) => g.id === wanted) || GRADES.some((g) => g.id === wanted) ? wanted : '';
  const options = s.lists.filter((l) => l.grade === grade).sort((a, b) => b.school_year - a.school_year || a.variant.localeCompare(b.variant));
  const list = options.find((l) => l.id === params.get('lista')) ?? options[0];
  const updated = s.lists.map((l) => l.last_verified_at).filter(Boolean).sort().at(-1) ?? s.verified_at;
  const pick = (p: Record<string, string>) => setParams(p, { preventScrollReset: true });
  // No celular as séries ficam numa faixa: a escolhida precisa estar à vista.
  const strip = useRef<HTMLElement>(null);
  useEffect(() => {
    const on = strip.current?.querySelector<HTMLElement>('[aria-pressed=true]');
    if (on) strip.current!.scrollLeft = on.offsetLeft - strip.current!.clientWidth / 2 + on.offsetWidth / 2;
  }, [grade]);
  return (
    <><div className="school-band"><div className="wrap">
      <p className="crumb"><Link to="/listas">Listas escolares</Link></p>
      <header className="school-head">
        <h1>{s.name}</h1>
        <details className="school-facts" open={!matchMedia('(max-width: 52rem)').matches}><summary>Endereço, contato e fonte</summary><dl className="facts">
          <div><dt>Rede</dt><dd>{NETWORKS[s.network]}</dd></div>
          <div><dt>Endereço</dt><dd>{[s.address, s.neighborhood].filter(Boolean).join(', ') || 'Não informado na fonte consultada'}</dd></div>
          <div><dt>Atende</dt><dd>{s.stages.length ? (Object.keys(STAGES) as Stage[]).filter((x) => s.stages.includes(x)).map((x) => STAGES[x]).join(', ') : 'Não informado na fonte consultada'}</dd></div>
          {s.phone && <div><dt>Telefone</dt><dd>{s.phone}</dd></div>}
          {s.website && <div><dt>Site</dt><dd><a href={s.website} target="_blank" rel="noopener">{new URL(s.website).hostname.replace(/^www\./, '')}</a></dd></div>}
          {updated && <div><dt>Conferido em</dt><dd>{date(updated)}</dd></div>}
          {s.data_source_url && <div><dt>Dados da escola</dt><dd><a href={s.data_source_url} target="_blank" rel="noopener">Ver fonte</a></dd></div>}
        </dl></details>
      </header></div></div>
      <div className="wrap page">
      <StatusNote s={s} state={state} year={year} target={target} />
      {known.length > 0 && <nav ref={strip} className="grade-nav" aria-label="Escolha a série">{known.map((g) => <button key={g.id} className="chip" aria-pressed={g.id === grade} onClick={() => pick({ serie: g.id })}>{g.short}{gradesWithList.includes(g) && <span className="dot" title="Com lista" ><span className="sr"> (com lista)</span></span>}</button>)}</nav>}
      {options.length > 1 && <label className="variant">Lista <select value={list?.id} onChange={(e) => pick({ serie: grade, lista: e.target.value })}>{options.map((l) => <option key={l.id} value={l.id}>{l.school_year}{l.variant && `, ${l.variant}`}</option>)}</select></label>}
      {grade ? list ? <ListView key={list.id} list={list} target={target} school={s} />
        : <div className="empty"><h2>{gradeLabel(grade)}: sem lista publicada</h2><p>Não localizamos uma lista oficial desta série. Peça à secretaria e, se tiver o link, envie para nós.</p><Link className="btn btn-line" to={`/livros?serie=${grade}`}>Ver livros de {gradeLabel(grade)} à venda</Link></div>
        : gradesWithList.length > 0 && <p className="lead">Escolha a série para abrir a lista. As marcadas com um ponto têm lista.</p>}
      <SuggestList target={target} schoolId={s.id} />
    </div></>
  );
}

function StatusNote({ s, state, year, target }: { s: School; state: string; year?: number; target: number }) {
  const link = s.list_page_url && <> <a href={s.list_page_url} target="_blank" rel="noopener">Abrir a página de listas da escola</a>.</>;
  if (state === 'atual') return <p className="notice notice-ok"><strong>Lista oficial de {year}.</strong> Transcrita da fonte publicada pela escola. Em caso de diferença, vale o documento oficial.{link}</p>;
  if (state === 'anterior') return <p className="notice notice-warn"><strong>Estas listas são de {year}, não de {target}.</strong> A lista de {target} ainda não foi localizada. Use como referência e confirme com a escola antes de comprar. {s.list_status_note}{link}</p>;
  if (state === 'solicitar') return <p className="notice notice-warn"><strong>A lista precisa ser pedida à escola.</strong> {s.list_status_note ?? 'Ela não está em página pública.'}{link}</p>;
  return <p className="notice"><strong>Lista de {target} não encontrada.</strong> {s.list_status_note ?? 'Não localizamos uma lista publicada pela escola. Consulte a secretaria.'}{link}</p>;
}

function ListView({ list, target, school }: { list: SchoolList; target: number; school: School }) {
  const items = useListItems(list.id), matches = useMatches(list.id);
  const [only, setOnly] = useState(false);
  const prices = useNewPrices(items.data?.map((i) => i.isbn) ?? []);
  useEffect(() => track('ver_lista', list.id), [list.id]);
  const byItem = useMemo(() => {
    const map = new Map<string, Match[]>();
    for (const m of matches.data ?? []) map.set(m.item_id, [...(map.get(m.item_id) ?? []), m]);
    return map;
  }, [matches.data]);
  if (items.isPending) return <Loading label="Abrindo a lista" />;
  if (items.error) return <Failure error={items.error} retry={() => items.refetch()} />;
  const books = items.data.filter((i) => i.kind === 'livro'), supplies = items.data.filter((i) => i.kind === 'material');
  const found = books.filter((b) => byItem.has(b.id));
  const shown = only ? found : books;
  return (
    <section className="list">
      <div className="list-head">
        <h2>{list.grade_label || gradeLabel(list.grade)}{list.variant && `, ${list.variant}`}</h2>
        <p><span className={`state state-${list.school_year >= target ? 'atual' : 'anterior'}`}>Ano letivo {list.school_year}</span> Conferida em {date(list.last_verified_at!)}. <a href={list.source_url!} target="_blank" rel="noopener">Abrir documento oficial</a></p>
        {list.transcription === 'parcial' && <p className="notice notice-warn">Transcrição parcial. Há itens no documento oficial que não estão aqui.</p>}
        {list.notes && <p className="quiet">{list.notes}</p>}
        <p className="row"><ShareWhats small label="Mandar esta lista no WhatsApp" text={`Lista de livros ${list.school_year} do ${list.grade_label || gradeLabel(list.grade)}, ${school.name}. Dá para ver quais já têm usado à venda:`} path={`/listas/${school.slug}?serie=${list.grade}`} />{list.transcription !== 'link' && books.length > 0 && <Link className="btn btn-line btn-small" to={`/anunciar-varios?escola=${school.slug}&serie=${list.grade}`}>Vender os livros desta série</Link>}</p>
      </div>
      {list.transcription === 'link' ? <p className="lead">Consulte os itens no documento oficial, pelo link acima.</p> : books.length > 0 && <>
        <div className="list-sum"><p aria-live="polite">{matches.isPending ? 'Comparando com os anúncios…' : matches.error ? '' : `${found.length} de ${plural(books.length, 'livro tem', 'livros têm')} anúncio no ReLê.`}</p>{found.length > 0 && <label className="check"><input type="checkbox" checked={only} onChange={(e) => setOnly(e.target.checked)} />Só com anúncio</label>}</div>
        {matches.error && <Failure error={matches.error} retry={() => matches.refetch()} />}
        <div className="pairs-head" aria-hidden="true"><span>Livro pedido pela escola</span><span>À venda no ReLê</span></div>
        <ul className="pairs">{shown.map((b) => <Pair key={b.id} item={b} ads={byItem.get(b.id)} loading={matches.isPending} failed={Boolean(matches.error)} list={list} school={school} price={prices.data?.get(b.isbn ?? '')} />)}</ul>
      </>}
      {supplies.length > 0 && <div className="supplies"><h3>Outros materiais</h3><ul>{supplies.map((m) => <li key={m.id}>{m.quantity && <strong>{m.quantity} </strong>}{m.title}{m.notes && <small> {m.notes}</small>}</li>)}</ul></div>}
      {list.transcription !== 'link' && !items.data.length && <p className="lead">O documento oficial não traz itens para esta série.</p>}
    </section>
  );
}

function Pair({ item, ads, loading, failed, list, school, price }: { item: ListItem; ads?: Match[]; loading: boolean; failed: boolean; list: SchoolList; school: School; price?: NewPriceRow }) {
  const sell = new URLSearchParams(Object.entries({ titulo: item.title, autor: item.author, editora: item.publisher, isbn: item.isbn, edicao: item.edition, serie: list.grade, escola: school.id }).filter((e): e is [string, string] => Boolean(e[1])));
  return (
    <li className="pair">
      <div className="wanted">{item.subject && <p className="subject">{item.subject}</p>}<h3>{item.title}</h3><p>{[item.author, item.publisher, item.edition].filter(Boolean).join(', ')}</p>{item.isbn && <p>ISBN {item.isbn}</p>}{item.notes && <p className="quiet">{item.notes}</p>}</div>
      <div className="offers">
        {ads ? ads.map((a) => (
          <Link key={a.listing_id} to={`/livro/${a.slug}`} className="offer">
            {a.photo && <img src={thumbUrl(a.photo)} alt="" width={48} height={64} loading="lazy" />}
            <span className="offer-text"><span className={`match match-${a.match}`}>{a.match === 'encontrado' ? 'Encontrado: mesmo ISBN' : 'Confirme a edição'}</span><b>{a.title}</b><span>{CONDITIONS[a.condition].label}{a.seller_name && `, com ${a.seller_name}`}{a.match === 'confirmar_edicao' && (a.isbn ? `. ISBN ${a.isbn}` : '. Anúncio sem ISBN')}</span></span>
            <strong>{money(a.price_cents)}</strong>
          </Link>)) : loading ? <p className="quiet">Procurando…</p> : failed ? <p className="quiet">Comparação indisponível</p> : <div className="none"><span className="match match-none">Indisponível no momento</span>{item.isbn && <AlertButton isbn={item.isbn} title={item.title} />}<Link to={`/anunciar?${sell}`}>Tenho este livro para vender</Link></div>}
        {ads && <NewPrice price={price} used={ads[0].match === 'encontrado' ? ads[0].price_cents : undefined} />}
      </div>
    </li>
  );
}
