import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAlerts, useSettings } from '../lib/api';
import { loginPath, useAuth } from '../lib/auth';
import { db, errorText } from '../lib/supabase';
import { Dialog, useFeedback } from './ui';

/** Aviso pedido antes de entrar: reabre a confirmação na volta. Fica no aparelho por uma hora. */
const KEY = 'avisar';
const pending = {
  set: (isbn: string) => { try { localStorage.setItem(KEY, `${isbn} ${Date.now()}`); } catch { /* a pessoa toca de novo */ } },
  take: (isbn: string) => {
    try {
      const [want, at] = (localStorage.getItem(KEY) ?? '').split(' ');
      if (want !== isbn) return false;
      localStorage.removeItem(KEY);
      return Date.now() - Number(at) < 36e5;
    } catch { return false; }
  },
};

export function AlertButton({ isbn, title }: { isbn: string; title: string }) {
  const { session } = useAuth();
  const { toast } = useFeedback();
  const nav = useNavigate(), loc = useLocation();
  const alerts = useAlerts(), mail = useSettings().data?.alert_email;
  const [open, setOpen] = useState(false), [ok, setOk] = useState(false), [busy, setBusy] = useState(false);
  const on = alerts.data?.some((a) => a.isbn === isbn);
  useEffect(() => { if (session && pending.take(isbn)) setOpen(true); }, [session, isbn]);
  const close = () => { setOpen(false); setOk(false); };
  const save = async () => {
    setBusy(true);
    const { error } = await db.rpc('create_alert', { p_isbn: isbn, p_title: title });
    setBusy(false);
    if (error) return toast(errorText(error), true);
    await alerts.refetch();
    close();
    toast('Aviso ligado.');
  };
  if (session && on) return <Link to="/avisos">Aviso ligado</Link>;
  return <>
    <button className="linkish" onClick={() => setOpen(true)}>Me avise quando aparecer</button>
    <Dialog open={open} onClose={close} title="Me avise quando aparecer">
      <p>Quando alguém anunciar <strong>{title}</strong> com o ISBN {isbn}, {mail ? 'mandamos um e-mail para você e o aviso aparece na sua conta.' : 'o aviso aparece na sua conta, em Avisos.'}</p>
      {session ? <>
        {mail && <p className="quiet">E-mail da sua conta: {session.user.email}</p>}
        <label className="check"><input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} />{mail ? 'Aceito receber e-mail sobre este livro.' : 'Quero ser avisado sobre este livro.'}</label>
        <p className="quiet">Você cancela quando quiser, em Avisos{mail && ' ou pelo link do e-mail'}.</p>
        <div className="row-end"><button className="btn btn-line" onClick={close}>Agora não</button><button className="btn" disabled={!ok || busy} onClick={save}>Ligar aviso</button></div>
      </> : <>
        <p className="quiet">Para isso, você precisa entrar ou criar uma conta. É de graça.</p>
        <div className="row-end"><button className="btn btn-line" onClick={close}>Agora não</button><button className="btn" onClick={() => { pending.set(isbn); nav(loginPath(loc.pathname + loc.search)); }}>Entrar</button></div>
      </>}
    </Dialog>
  </>;
}
