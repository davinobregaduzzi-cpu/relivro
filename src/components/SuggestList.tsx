import { useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { loginPath, useAuth } from '../lib/auth';
import { GRADES } from '../lib/constants';
import { db, errorText } from '../lib/supabase';
import { Field, useFeedback } from './ui';

/** Famílias ajudam a manter as listas em dia; a equipe confere antes de publicar. */
export function SuggestList({ target, schoolId }: { target: number; schoolId?: string }) {
  const { session } = useAuth();
  const { toast } = useFeedback();
  const loc = useLocation();
  const [busy, setBusy] = useState(false);
  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (!f.url.trim() && !f.message.trim()) return toast('Informe o link da lista ou escreva uma mensagem.', true);
    setBusy(true);
    const { error } = await db.from('list_suggestions').insert({ school_id: schoolId ?? null, school_name: f.school?.trim() || null, school_year: target, grade: f.grade || null, url: f.url.trim() || null, message: f.message.trim() || null });
    setBusy(false);
    if (error) return toast(errorText(error), true);
    form.reset();
    toast('Recebido. A equipe vai conferir com a fonte oficial.');
  };
  return (
    <details className="suggest"><summary>{schoolId ? `Tenho a lista de ${target} desta escola` : 'Minha escola ou lista não está aqui'}</summary>
      {!session ? <p><Link to={loginPath(loc.pathname + loc.search)}>Entre na sua conta</Link> para enviar o link da lista.</p> : (
        <form onSubmit={send}>
          {!schoolId && <Field label="Escola">{(p) => <input {...p} name="school" required minLength={3} maxLength={140} />}</Field>}
          <Field label="Série" optional>{(p) => <select {...p} name="grade"><option value="">Todas</option>{GRADES.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}</select>}</Field>
          <Field label="Link da lista no site da escola" optional>{(p) => <input {...p} name="url" type="url" placeholder="https://" pattern="https?://.+" maxLength={500} />}</Field>
          <Field label="Mensagem" optional>{(p) => <textarea {...p} name="message" rows={3} maxLength={1000} />}</Field>
          <button className="btn" disabled={busy}>Enviar para conferência</button>
        </form>)}
    </details>
  );
}
