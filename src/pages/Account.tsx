import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AccountNav } from '../components/AccountNav';
import { Failure, Field, Loading, useFeedback, useMeta } from '../components/ui';
import { useInvite } from '../lib/invite';
import { Progress, thanks } from './Invite';
import { useAuth } from '../lib/auth';
import { NEIGHBORHOODS } from '../lib/constants';
import { parseWhatsapp, showWhatsapp } from '../lib/format';
import { removePhotos } from '../lib/images';
import { db, errorText, run } from '../lib/supabase';

export default function Account() {
  useMeta('Minha conta');
  const { session } = useAuth();
  const uid = session!.user.id;
  const { toast, confirm } = useFeedback();
  const cache = useQueryClient();
  const nav = useNavigate();
  const [bad, setBad] = useState('');
  const [busy, setBusy] = useState(false);
  const q = useQuery({ queryKey: ['account', uid], queryFn: async () => {
    const [p, c] = await Promise.all([db.from('profiles').select('name, bio, neighborhood').eq('id', uid).single().throwOnError(), db.from('profile_contacts').select('whatsapp').eq('user_id', uid).maybeSingle().throwOnError()]);
    return { ...p.data, whatsapp: c.data?.whatsapp ? showWhatsapp(c.data.whatsapp) : '' };
  } });
  const joined = useInvite().data?.joined;
  if (q.isPending) return <Loading />;
  if (q.error) return <div className="wrap page"><Failure error={q.error} retry={() => q.refetch()} /></div>;

  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const phone = f.whatsapp.trim() ? parseWhatsapp(f.whatsapp) : '';
    if (phone === null) return setBad('Informe um celular com DDD, como (21) 91234-5678.');
    setBad(''); setBusy(true);
    try {
      if (!phone && q.data.whatsapp) {
        const { count } = await db.from('listings').select('id', { count: 'exact', head: true }).eq('seller_id', uid).eq('status', 'ativo').throwOnError();
        if (count) { setBad('Pause seus anúncios ativos antes de tirar o WhatsApp.'); return; }
      }
      await db.from('profiles').update({ name: f.name.trim(), bio: f.bio.trim() || null, neighborhood: f.neighborhood || null }).eq('id', uid).throwOnError();
      await (phone ? db.from('profile_contacts').upsert({ user_id: uid, whatsapp: phone }) : db.from('profile_contacts').delete().eq('user_id', uid)).throwOnError();
      await cache.invalidateQueries();
      toast('Perfil salvo.');
    } catch (err) { toast(errorText(err), true); } finally { setBusy(false); }
  };
  const remove = async () => {
    if (!(await confirm({ title: 'Excluir sua conta?', body: 'Seus anúncios, fotos, favoritos e dados de contato serão apagados para sempre.', action: 'Excluir conta', danger: true }))) return;
    try {
      const ads = await run(db.from('listings').select('listing_photos(path)').eq('seller_id', uid)) as { listing_photos: { path: string }[] }[];
      const paths = ads.flatMap((a) => a.listing_photos.map((p) => p.path));
      for (let i = 0; i < paths.length; i += 100) await removePhotos(paths.slice(i, i + 100));
      await db.rpc('delete_my_account').throwOnError();
      await db.auth.signOut({ scope: 'local' });
      toast('Conta excluída.');
      nav('/');
    } catch (err) { toast(errorText(err), true); }
  };
  return (
    <div className="wrap page"><AccountNav /><div className="form-page">
      <header><h1>Minha conta</h1><p>{session!.user.email}</p><p><Link to={`/vendedor/${uid}`}>Ver meu perfil</Link></p><p><Link to="/nova-senha">Trocar senha</Link></p></header>
      <div>
        {joined !== undefined && <section className="part"><h2>Famílias que você trouxe</h2>{joined >= 2 ? <p className="notice notice-ok">{thanks(joined)}</p> : <Progress joined={joined} />}<Link className="btn btn-line btn-small" to="/chamar">Chamar outra família</Link></section>}
        <form onSubmit={save}>
          <Field label="Nome" hint="Aparece nos seus anúncios">{(p) => <input {...p} name="name" defaultValue={q.data.name} required minLength={2} maxLength={80} />}</Field>
          <Field label="Bairro" optional>{(p) => <select {...p} name="neighborhood" defaultValue={q.data.neighborhood ?? ''}><option value="">Não informar</option>{NEIGHBORHOODS.map((n) => <option key={n}>{n}</option>)}</select>}</Field>
          <Field label="WhatsApp" error={bad} hint="Necessário para anunciar. Só pessoas com conta conseguem vê-lo, em anúncios ativos.">{(p) => <input {...p} name="whatsapp" type="tel" autoComplete="tel-national" defaultValue={q.data.whatsapp} />}</Field>
          <Field label="Sobre você" optional>{(p) => <textarea {...p} name="bio" rows={4} maxLength={400} defaultValue={q.data.bio ?? ''} />}</Field>
          <button className="btn" disabled={busy}>Salvar perfil</button>
        </form>
        <section className="danger-zone"><h2>Excluir conta</h2><p>Apaga seus dados e anúncios do ReLê de forma definitiva.</p><button className="btn btn-danger" onClick={remove}>Excluir conta</button></section>
      </div>
    </div></div>
  );
}
