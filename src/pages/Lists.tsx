import { useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { SchoolPicker } from '../components/SchoolPicker';
import { SuggestList } from '../components/SuggestList';
import { Empty, Failure, Loading, useMeta } from '../components/ui';
import { listState, useSchools, useSettings, type ListState } from '../lib/api';
import { NETWORKS, STAGES } from '../lib/constants';
import { plural } from '../lib/format';

export const stateText = (state: ListState, year: number | undefined, target: number) => ({
  atual: `Lista oficial de ${year}`, anterior: `Só lista de ${year}`, nao_encontrada: `Lista de ${target} não encontrada`, solicitar: 'Pedir à escola',
})[state];
const FEW = 8;
/** Grupos longos mostram o começo; a busca e os filtros continuam valendo para todas as escolas. */
function Group({ label, count, main, children }: { label: string; count: number; main: boolean; children: ReactNode[] }) {
  const [all, setAll] = useState(false);
  const long = count > FEW + 2;
  return (
    <section className={main ? 'net net-main' : 'net'}><h2>{label}</h2><ul className="school-rows">{long && !all ? children.slice(0, FEW) : children}</ul>
      {long && !all && <button className="btn btn-line net-more" onClick={() => setAll(true)}>Mostrar as {count} escolas</button>}</section>
  );
}
const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function Lists() {
  useMeta('Listas escolares de Niterói', 'Listas oficiais de livros e materiais das escolas de Niterói, com os livros usados à venda ao lado.');
  const schools = useSchools(), settings = useSettings();
  const [text, setText] = useState(''), [net, setNet] = useState(''), [stage, setStage] = useState(''), [only, setOnly] = useState(false);
  const target = settings.data?.target_school_year ?? 0;
  const rows = useMemo(() => (schools.data ?? []).map((s) => ({ s, ...listState(s, s.lists, target) }))
    .filter(({ s, state }) => (!text || plain(`${s.name} ${s.neighborhood ?? ''}`).includes(plain(text))) && (!net || s.network === net) && (!stage || s.stages.includes(stage)) && (!only || state === 'atual' || state === 'anterior')), [schools.data, target, text, net, stage, only]);
  const has = (r: (typeof rows)[number]) => r.state === 'atual' || r.state === 'anterior';
  const groups = [['Com lista publicada', rows.filter(has)] as const, ...Object.entries(NETWORKS).map(([k, label]) => [`Rede ${label.toLowerCase()}, sem lista`, rows.filter((r) => !has(r) && r.s.network === k)] as const)];
  const unknown = stage ? (schools.data ?? []).filter((s) => !s.stages.length).length : 0;
  const err = schools.error ?? settings.error;
  return (
    <div className="wrap page">
      <header className="lists-head"><div><h1>Listas escolares de Niterói</h1><p>Consulte a lista da escola e veja quais livros já estão à venda no ReLê. Só publicamos lista com fonte oficial, sempre com o ano letivo e a data da conferência.</p></div><div className="panel"><SchoolPicker /></div></header>
      {err ? <Failure error={err} retry={() => { schools.refetch(); settings.refetch(); }} /> : schools.isPending || settings.isPending ? <Loading label="Carregando escolas" /> : <>
        <div className="filter-line">
          <input type="search" aria-label="Buscar escola ou bairro" placeholder="Escola ou bairro" value={text} onChange={(e) => setText(e.target.value)} />
          <select aria-label="Rede" value={net} onChange={(e) => setNet(e.target.value)}><option value="">Todas as redes</option>{Object.entries(NETWORKS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <select aria-label="Etapa" value={stage} onChange={(e) => setStage(e.target.value)}><option value="">Todas as etapas</option>{Object.entries(STAGES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <label className="check"><input type="checkbox" checked={only} onChange={(e) => setOnly(e.target.checked)} />Só com lista</label>
        </div>
        <p className="quiet" aria-live="polite">{plural(rows.length, 'escola', 'escolas')}. O ano letivo de referência é {target}.{unknown > 0 && ` Este filtro não inclui ${plural(unknown, 'escola', 'escolas')} sem etapa informada na fonte.`}</p>
        {rows.length ? groups.map(([label, g]) => g.length > 0 && (
          <Group key={label} label={label} count={g.length} main={has(g[0])}>{g.map(({ s, state, year }) => (
            <li key={s.id}><Link to={`/listas/${s.slug}`}>{s.name}</Link><span>{s.neighborhood ?? 'Bairro não informado'}</span><span className={`state state-${state}`}>{stateText(state, year, target)}</span></li>))}</Group>))
          : <Empty title="Nenhuma escola encontrada">Confira a grafia ou limpe os filtros. Se a escola não está aqui, avise a equipe abaixo.</Empty>}
        <SuggestList target={target} />
      </>}
    </div>
  );
}
