import { useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSchools } from '../lib/api';
import { GRADES, gradeLabel } from '../lib/constants';
import { Failure, Field } from './ui';

/** Escola e série: o caminho mais curto até a lista. */
export function SchoolPicker() {
  const schools = useSchools();
  const nav = useNavigate();
  const [slug, setSlug] = useState('');
  const [grade, setGrade] = useState('');
  const school = schools.data?.find((s) => s.slug === slug);
  const grades = useMemo(() => {
    const ids = new Set([...(school?.grades ?? []), ...(school?.lists.map((l) => l.grade) ?? [])]);
    return ids.size ? GRADES.filter((g) => ids.has(g.id)) : GRADES;
  }, [school]);
  const go = (e: FormEvent) => { e.preventDefault(); if (slug) nav(`/listas/${slug}${grade ? `?serie=${grade}` : ''}`); };
  if (schools.error) return <Failure error={schools.error} retry={() => schools.refetch()} />;
  return (
    <form className="picker" onSubmit={go}>
      <Field label="Escola">{(p) => (
        <select {...p} required value={slug} onChange={(e) => { setSlug(e.target.value); setGrade(''); }}>
          <option value="">{schools.isPending ? 'Carregando escolas…' : 'Selecione a escola'}</option>
          {[['Com lista publicada', true], ['Outras escolas', false]].map(([label, has]) => <optgroup key={String(has)} label={String(label)}>{schools.data?.filter((s) => s.lists.length > 0 === has).map((s) => <option key={s.id} value={s.slug}>{s.name}{s.neighborhood ? ` (${s.neighborhood})` : ''}</option>)}</optgroup>)}
        </select>)}
      </Field>
      <Field label="Série">{(p) => (
        <select {...p} value={grade} onChange={(e) => setGrade(e.target.value)}>
          <option value="">Todas as séries</option>
          {grades.map((g) => <option key={g.id} value={g.id}>{gradeLabel(g.id)}</option>)}
        </select>)}
      </Field>
      <button className="btn">Ver lista</button>
    </form>
  );
}
