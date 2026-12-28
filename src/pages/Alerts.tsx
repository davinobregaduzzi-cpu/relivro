import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AccountNav } from '../components/AccountNav';
import { Empty, Failure, Loading, useFeedback, useMeta } from '../components/ui';
import { useAlerts } from '../lib/api';
import { ago, money } from '../lib/format';
import { db, errorText } from '../lib/supabase';

export default function Alerts() {
  useMeta('Avisos');
  const q = useAlerts();
  const cache = useQueryClient();
  const { toast } = useFeedback();
  const fresh = q.data?.some((a) => a.hits.some((h) => !h.seen_at));
  useEffect(() => { if (fresh) void db.rpc('see_alerts').then(() => {}); }, [fresh]);
  useEffect(() => () => { void cache.invalidateQueries({ queryKey: ['alerts'] }); }, [cache]);
  if (q.isPending) return <Loading />;
  if (q.error) return <div className="wrap page"><Failure error={q.error} retry={() => q.refetch()} /></div>;
  const cancel = async (id: string) => {
    const { error } = await db.from('book_alerts').delete().eq('id', id);
    if (error) return toast(errorText(error), true);
    await q.refetch();
    toast('Aviso cancelado.');
  };
  if (!q.data.length) return <div className="wrap page"><AccountNav /><Empty title="Nenhum aviso ligado" action={{ to: '/listas', label: 'Abrir lista da escola' }}>Na lista da escola, toque em “Me avise quando aparecer” no livro que falta.</Empty></div>;
  return (
    <div className="wrap page"><AccountNav />
      <h1>Avisos</h1><p className="lead">Livros que você está esperando. Quando alguém anunciar, aparece aqui{q.data.some((a) => a.by_email) && ' e no seu e-mail'}.</p>
      <ul className="records">{q.data.map((a) => { const ads = a.hits.filter((h) => h.listings?.status === 'ativo'); return (
        <li key={a.id}><div><strong>{a.title}</strong><p className="quiet">ISBN {a.isbn}</p>
          {ads.length ? <ul className="found">{ads.map((h) => <li key={h.listings!.slug}><Link to={`/livro/${h.listings!.slug}`}>Apareceu por {money(h.listings!.price_cents)}</Link> <span className="quiet">{ago(h.created_at)}</span></li>)}</ul> : <p className="quiet">Ainda não apareceu.</p>}</div>
          <button className="btn btn-line btn-small" onClick={() => cancel(a.id)}>Cancelar aviso</button></li>); })}</ul>
    </div>
  );
}

/** Aberta pelo link do e-mail. Pede um toque, para o leitor de e-mail não cancelar sozinho ao visitar o link. */
export function CancelAlert() {
  useMeta('Cancelar aviso');
  const token = useSearchParams()[0].get('t') ?? '';
  const [done, setDone] = useState<string>(), [busy, setBusy] = useState(false);
  const { toast } = useFeedback();
  const go = async () => {
    setBusy(true);
    const { data, error } = await db.rpc('cancel_alert', { p_token: token });
    setBusy(false);
    if (error) return toast(errorText(error), true);
    setDone(data ? `Pronto. Não avisamos mais sobre “${data}”.` : 'Este aviso já tinha sido cancelado.');
  };
  if (!/^[0-9a-f-]{36}$/.test(token)) return <div className="wrap page"><Empty title="Link incompleto" action={{ to: '/avisos', label: 'Ver meus avisos' }}>Abra o link do e-mail de novo ou cancele na sua conta.</Empty></div>;
  return <div className="wrap page narrow"><h1>Cancelar aviso</h1>{done ? <><p className="lead" role="status">{done}</p><Link to="/">Ir para o início</Link></> : <><p className="lead">Você não recebe mais e-mail sobre este livro.</p><button className="btn" disabled={busy} onClick={go}>Cancelar aviso</button></>}</div>;
}
