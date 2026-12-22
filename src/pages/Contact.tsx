import { useState, type FormEvent } from 'react';
import { Failure, Field, useMeta } from '../components/ui';
import { useSettings } from '../lib/api';
import { useAuth } from '../lib/auth';
import { db } from '../lib/supabase';

export default function Contact() {
  useMeta('Contato', 'Fale com a equipe do ReLivro.');
  const { session } = useAuth();
  const mail = useSettings().data?.contact_email;
  const [state, setState] = useState<{ sent?: boolean; busy?: boolean; error?: unknown }>({});
  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (f.site) return setState({ sent: true }); // campo invisível, só robôs preenchem
    setState({ busy: true });
    const { error } = await db.rpc('send_contact_message', { p_name: f.name, p_email: f.email, p_subject: f.subject, p_message: f.message });
    setState(error ? { error } : { sent: true });
  };
  return (
    <div className="wrap page form-page">
      <header><h1>Contato</h1><p>Dúvidas, correções em listas escolares, imprensa ou pedidos sobre seus dados. Respondemos por e-mail.</p>{mail && <p><a href={`mailto:${mail}`}>{mail}</a></p>}<p>Problema com um anúncio? Use “Denunciar anúncio” na página do livro, que chega mais rápido à moderação.</p></header>
      {state.sent ? <div className="notice notice-ok" role="status"><p><strong>Mensagem enviada.</strong> A equipe recebeu e vai responder por e-mail.</p><button className="linkish" onClick={() => setState({})}>Enviar outra</button></div> : (
        <form onSubmit={send}>
          <Field label="Nome">{(p) => <input {...p} name="name" autoComplete="name" required minLength={2} maxLength={80} />}</Field>
          <Field label="E-mail">{(p) => <input {...p} name="email" type="email" autoComplete="email" defaultValue={session?.user.email} required maxLength={160} />}</Field>
          <Field label="Assunto">{(p) => <input {...p} name="subject" required minLength={3} maxLength={120} />}</Field>
          <Field label="Mensagem">{(p) => <textarea {...p} name="message" rows={7} required minLength={10} maxLength={3000} />}</Field>
          <input name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" className="sr" />
          {state.error ? <Failure error={state.error} /> : null}
          <button className="btn" disabled={state.busy}>{state.busy ? 'Enviando…' : 'Enviar mensagem'}</button>
        </form>)}
    </div>
  );
}
