import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { BookEntry, BookSkeletons } from '../components/Books';
import { Empty, Failure, useMeta } from '../components/ui';
import { track, useSchools, useSearch } from '../lib/api';
import { CATEGORIES, CONDITIONS, GRADES, STAGES, gradeLabel, gradesOf, type Stage } from '../lib/constants';
import { money, parseMoney, plural } from '../lib/format';

const PAGE = 24;
const SORTS: Record<string, string> = { recentes: 'Mais recentes', antigos: 'Mais antigos', 'menor-preco': 'Menor preço', 'maior-preco': 'Maior preço' };

export default function Explore() {
  const [params, setParams] = useSearchParams();
  const schools = useSchools();
  const q = params.get('q') ?? '';
  const page = Math.max(1, Math.trunc(Number(params.get('pagina'))) || 1);
  const grades = params.getAll('serie').filter((g) => GRADES.some((x) => x.id === g));
  const cats = params.getAll('categoria').filter((c) => c in CATEGORIES);
  const conds = params.getAll('estado').filter((c) => c in CONDITIONS);
  const schoolSlug = params.get('escola') ?? '';
  const school = schools.data?.find((s) => s.slug === schoolSlug);
  const min = parseMoney(params.get('min') ?? ''), max = parseMoney(params.get('max') ?? '');
  const sort = params.get('ordem') ?? 'recentes';
  useMeta(q ? `Busca por ${q}` : 'Explorar livros', 'Livros didáticos, paradidáticos e de literatura usados, à venda em Niterói.');

  const search = useSearch({
    p_query: q || undefined, p_min: min ?? undefined, p_max: max ?? undefined, p_school: school?.id,
    p_grades: grades.length ? grades : undefined, p_categories: cats.length ? cats : undefined, p_conditions: conds.length ? conds : undefined,
    p_sort: sort, p_limit: PAGE, p_offset: (page - 1) * PAGE,
  }, !schoolSlug || !schools.isPending);
  useEffect(() => { if (q) track('busca', q); }, [q]);

  const update = (fn: (p: URLSearchParams) => void) => { const p = new URLSearchParams(params); fn(p); p.delete('pagina'); setParams(p); };
  const set = (k: string, v: string) => update((p) => (v ? p.set(k, v) : p.delete(k)));
  const flip = (k: string, v: string) => update((p) => { const all = p.getAll(k); p.delete(k); (all.includes(v) ? all.filter((x) => x !== v) : [...all, v]).forEach((x) => p.append(k, x)); });
  const [text, setText] = useState(q), [lo, setLo] = useState(params.get('min') ?? ''), [hi, setHi] = useState(params.get('max') ?? '');
  const urlLo = params.get('min') ?? '', urlHi = params.get('max') ?? '';
  // Só acompanha o próprio valor: tocar numa série não apaga o preço que a pessoa acabou de digitar.
  useEffect(() => setText(q), [q]);
  useEffect(() => setLo(urlLo), [urlLo]);
  useEffect(() => setHi(urlHi), [urlHi]);
  const priceBad = [lo, hi].some((v) => v.trim() && parseMoney(v) === null);
  const applyPrice = () => { if (!priceBad) update((p) => { lo.trim() ? p.set('min', lo.trim()) : p.delete('min'); hi.trim() ? p.set('max', hi.trim()) : p.delete('max'); }); };
  const submitPrice = (e: FormEvent) => { e.preventDefault(); applyPrice(); };
  const active = grades.length + cats.length + conds.length + (schoolSlug ? 1 : 0) + (min !== null ? 1 : 0) + (max !== null ? 1 : 0);
  const total = search.data?.[0]?.total ?? 0;
  const pageLink = (n: number) => { const p = new URLSearchParams(params); p.set('pagina', String(n)); return `?${p}`; };
  // Painel lateral no computador, tela cheia no celular. O <dialog> cuida de foco, Esc e fundo.
  const panel = useRef<HTMLDialogElement>(null), closer = useRef<HTMLButtonElement>(null), box = useRef<HTMLInputElement>(null);
  const openFilters = () => { panel.current?.showModal(); closer.current?.focus(); };
  const closeFilters = () => panel.current?.close();
  const wantsSearch = (useLocation().state as { buscar?: boolean } | null)?.buscar;
  useEffect(() => { if (wantsSearch) box.current?.focus(); }, [wantsSearch]);
  const stageOf = (s: Stage) => gradesOf(s).map((g) => g.id);
  const isStage = (s: Stage) => stageOf(s).length === grades.length && stageOf(s).every((g) => grades.includes(g));
  const pickStage = (s?: Stage) => update((p) => { p.delete('serie'); if (s) stageOf(s).forEach((g) => p.append('serie', g)); });
  const whole = (Object.keys(STAGES) as Stage[]).some(isStage);
  const chips: [string, () => void][] = [
    ...(school ? [[school.name, () => set('escola', '')] as [string, () => void]] : []),
    ...(whole ? [] : grades.map((g): [string, () => void] => [gradeLabel(g), () => flip('serie', g)])),
    ...conds.map((c): [string, () => void] => [CONDITIONS[c].label, () => flip('estado', c)]), ...cats.map((c): [string, () => void] => [CATEGORIES[c], () => flip('categoria', c)]),
    ...(min !== null ? [[`A partir de ${money(min)}`, () => set('min', '')] as [string, () => void]] : []), ...(max !== null ? [[`Até ${money(max)}`, () => set('max', '')] as [string, () => void]] : []),
  ];

  return (
    <div className="wrap page">
      <div className="explore-head">
        <h1>Explorar livros</h1>
        <form role="search" className="search" onSubmit={(e) => { e.preventDefault(); set('q', text.trim()); }}>
          <label className="sr" htmlFor="q">Buscar por título, autor, editora ou ISBN</label>
          <input ref={box} id="q" type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Título, autor ou ISBN" />
          <button className="btn">Buscar</button>
        </form>
      </div>
      <div className="stages" role="group" aria-label="Etapa">
        <button aria-pressed={!grades.length} onClick={() => pickStage()}>Todos</button>{(Object.keys(STAGES) as Stage[]).map((s) => <button key={s} aria-pressed={isStage(s)} onClick={() => pickStage(s)}>{STAGES[s]}</button>)}
      </div>
          <dialog ref={panel} className="filters" aria-label="Filtros" onClick={(e) => { if (e.target === panel.current) closeFilters(); }}><div className="filters-in">
            <div className="filters-top"><h2>Filtros</h2><button ref={closer} type="button" className="btn btn-line btn-small" onClick={closeFilters}>Fechar</button></div>
            <div className="filters-body">{active > 0 && <button className="linkish" onClick={() => setParams(q ? { q } : {})}>Limpar filtros</button>}
            <div className="field"><label htmlFor="f-escola">Escola</label>
              <select id="f-escola" value={schoolSlug} onChange={(e) => set('escola', e.target.value)}><option value="">Qualquer escola</option>{schools.data?.map((s) => <option key={s.id} value={s.slug}>{s.name}</option>)}</select>
              {school && <p className="field-note"><Link to={`/listas/${school.slug}`}>Ver a lista desta escola</Link></p>}
            </div>
            <form onSubmit={submitPrice}><fieldset className="price"><legend>Preço (R$)</legend>
              <input inputMode="decimal" aria-label="Preço mínimo" placeholder="de" value={lo} onChange={(e) => setLo(e.target.value)} />
              <input inputMode="decimal" aria-label="Preço máximo" placeholder="até" value={hi} onChange={(e) => setHi(e.target.value)} />
              <button className="btn btn-line">Aplicar</button>
              {priceBad && <p className="field-note bad" role="alert">Use valores como 35 ou 35,90.</p>}
            </fieldset></form>
            <fieldset><legend>Conservação</legend>{Object.entries(CONDITIONS).map(([k, c]) => <label className="check" key={k}><input type="checkbox" checked={conds.includes(k)} onChange={() => flip('estado', k)} />{c.label}</label>)}</fieldset>
            <fieldset><legend>Categoria</legend>{Object.entries(CATEGORIES).map(([k, c]) => <label className="check" key={k}><input type="checkbox" checked={cats.includes(k)} onChange={() => flip('categoria', k)} />{c}</label>)}</fieldset>
            <fieldset><legend>Série</legend>{(Object.keys(STAGES) as Stage[]).map((s) => <div className="chips" key={s} role="group" aria-label={STAGES[s]}><span>{STAGES[s]}</span>{gradesOf(s).map((g) => <button key={g.id} type="button" className="chip" aria-pressed={grades.includes(g.id)} onClick={() => flip('serie', g.id)}>{g.short}</button>)}</div>)}</fieldset></div>
            <div className="filters-end"><button type="button" className="btn" disabled={priceBad} onClick={() => { if (lo !== (params.get('min') ?? '') || hi !== (params.get('max') ?? '')) applyPrice(); closeFilters(); }}>{search.isPending ? 'Buscando…' : `Mostrar ${plural(Number(total), 'livro', 'livros')}`}</button></div>
          </div></dialog>
        <section aria-label="Resultados" aria-busy={search.isFetching}>
          <div className="results-bar">
            <button className="btn btn-line" aria-haspopup="dialog" onClick={openFilters}>Filtros{active ? ` (${active})` : ''}</button>
            <p aria-live="polite">{search.isPending ? 'Buscando…' : search.data ? `${plural(Number(total), 'livro', 'livros')}${q ? ` para “${q}”` : ''}` : ''}</p>
            <label><span>Ordenar por </span><select value={sort} onChange={(e) => set('ordem', e.target.value === 'recentes' ? '' : e.target.value)}>{Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          </div>
          {chips.length > 0 && <ul className="active-chips" aria-label="Filtros ativos">{chips.map(([label, off]) => <li key={label}>{label}<button aria-label={`Tirar filtro: ${label}`} onClick={off}>×</button></li>)}</ul>}
          {search.data?.[0]?.similar && <p className="notice">Não achamos exatamente “{q}”. Estes são os mais parecidos.</p>}
          {search.isPending ? <BookSkeletons /> : search.error ? <Failure error={search.error} retry={() => search.refetch()} />
            : search.data.length ? <div className="book-grid">{search.data.map((b, i) => <BookEntry key={b.id} book={b} eager={i < 4} />)}</div>
            : page > 1 ? <Empty title="Esta página não tem livros" action={{ to: '/livros', label: 'Voltar ao início' }} />
            : q || active ? <><Empty title={active ? 'Nenhum livro com esses critérios' : 'Este livro ainda não está à venda'}>{active ? 'Limpe algum filtro para ver mais livros.' : 'Confira a grafia ou busque pelo ISBN da contracapa. Os anúncios mudam todo dia: vale voltar.'}</Empty>
              <p className="next-steps">{active > 0 && <button className="btn" onClick={() => setParams(q ? { q } : {})}>Limpar filtros</button>}{q && <Link className="btn btn-line" to="/livros">Ver todos os livros</Link>}<Link className="btn btn-line" to="/listas">Ver a lista da escola</Link></p></>
            : <Empty title="Nenhum livro anunciado ainda" action={{ to: '/anunciar', label: 'Anunciar livro' }}>Seja a primeira pessoa a colocar um livro na estante.</Empty>}
          {total > PAGE && <nav className="pager" aria-label="Páginas">{page > 1 ? <Link className="btn btn-line" to={pageLink(page - 1)}>Anterior</Link> : <span />}<span>Página {page} de {Math.ceil(total / PAGE)}</span>{page * PAGE < total ? <Link className="btn btn-line" to={pageLink(page + 1)}>Próxima</Link> : <span />}</nav>}
        </section>
    </div>
  );
}
