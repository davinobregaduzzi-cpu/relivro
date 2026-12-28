import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Tent } from '../components/Brand';
import { Failure, Loading, useFeedback, useMeta } from '../components/ui';
import { track, useMyListings, useSchools } from '../lib/api';
import { inviteText, useInvite, withInvite } from '../lib/invite';
import { plural } from '../lib/format';

export const thanks = (n: number) => `Você trouxe ${plural(n, 'família', 'famílias')} para o ReLê. Obrigado!`;

export function Progress({ joined }: { joined: number }) {
  const n = Math.min(joined, 2);
  return <div className="joined"><span aria-hidden="true">{[0, 1].map((i) => <i key={i} className={i < n ? 'on' : ''}><Tent /></i>)}</span><p><strong>{n} de 2</strong> {n === 1 ? 'família entrou' : 'famílias entraram'} pelo seu link</p></div>;
}

/** Convite opcional. Aparece depois de publicar (uma vez por dia) e pelo botão em Meus anúncios. */
export default function Invite() {
  useMeta('Chame mais 2 famílias');
  const nav = useNavigate();
  const { toast } = useFeedback();
  const { slug, total } = (useLocation().state ?? {}) as { slug?: string; total?: number };
  const invite = useInvite(), mine = useMyListings(), schools = useSchools();
  const error = invite.error ?? mine.error;
  if (error) return <div className="wrap page"><Failure error={error} retry={() => { invite.refetch(); mine.refetch(); }} /></div>;
  if (!invite.data || !mine.data || schools.isPending) return <Loading />;

  // O link abre a lista da escola do anúncio, na série dele. Sem escola com lista, abre a página inicial.
  const withList = (id: string | null) => schools.data?.find((s) => s.id === id && s.lists.length);
  const ad = slug ? mine.data.find((l) => l.slug === slug) : mine.data.find((l) => l.status === 'ativo' && withList(l.school_id));
  const school = ad && withList(ad.school_id);
  const path = school ? `/listas/${school.slug}${school.lists.some((l) => l.grade === ad.grade) ? `?serie=${ad.grade}` : ''}` : '/';
  const link = withInvite(path, invite.data.code), text = inviteText(link, school?.name), joined = invite.data.joined;
  const back = slug && !(total! > 1) ? `/livro/${slug}` : '/meus-anuncios';
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); toast('Link copiado.'); } catch { toast('Não deu para copiar sozinho. Segure o dedo no link para copiar.', true); }
  };
  return (
    <div className="wrap page invite">
      {slug && <p className="notice notice-ok" role="status"><strong>{total! > 1 ? `Pronto, seus ${total} livros estão no ReLê!` : 'Pronto, seu livro está no ReLê!'}</strong> <Link to={back}>{total! > 1 ? 'Ver meus anúncios' : 'Ver meu anúncio'}</Link></p>}
      <h1>{joined >= 2 ? 'Quer chamar mais alguém?' : 'Chama mais 2 famílias?'}</h1>
      <p className="lead">Quanto mais gente anunciar, mais fácil fica achar os livros da lista.</p>
      {joined >= 2 ? <p className="notice notice-ok">{thanks(joined)}</p> : <Progress joined={joined} />}
      <div className="invite-do">
        <a className="btn btn-green" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener" onClick={() => track('whatsapp_convite', String(Date.now()))}>Chamar no WhatsApp</a>
        <button className="btn btn-line" onClick={copy}>Copiar link</button>
        <button className="btn btn-line" onClick={() => nav(back)}>Agora não</button>
      </div>
      <p className="quiet">A mensagem já vai pronta e você escolhe para quem mandar:</p>
      <blockquote className="invite-msg">{text}</blockquote>
      <p className="quiet">A conta sobe quando alguém cria a conta pelo seu link. Seu nome, telefone e e-mail não aparecem nele.</p>
    </div>
  );
}
