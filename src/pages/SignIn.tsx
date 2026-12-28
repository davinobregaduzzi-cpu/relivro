import { useQuery } from '@tanstack/react-query';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import pilhas from '../assets/pilhas.webp';
import { Field, Loading, useMeta } from '../components/ui';
import { useAuth } from '../lib/auth';
import { safePath } from '../lib/format';
import { arrival } from '../lib/invite';
import { db, errorText, googleEnabled } from '../lib/supabase';

type Mode = 'entrar' | 'cadastrar' | 'recuperar' | 'link';
const TITLE: Record<Mode, string> = { entrar: 'Entrar', cadastrar: 'Criar conta', recuperar: 'Recuperar senha', link: 'Entrar sem senha' };

export default function SignIn() {
  const [params] = useSearchParams();
  const back = safePath(params.get('volta'));
  const { session, ready } = useAuth();
  const nav = useNavigate();
  const [mode, setMode] = useState<Mode>(params.get('modo') === 'cadastrar' ? 'cadastrar' : 'entrar');
  const [error, setError] = useState(() => {
    // Google ou um link de e-mail vencido devolvem o erro no endereço.
    const h = new URLSearchParams(location.hash.slice(1));
    if (h.get('error_code') === 'otp_expired') return 'Este link venceu ou já foi usado. Peça um novo.';
    return h.get('error') || params.get('error') ? 'O login não foi concluído. Tente de novo.' : '';
  });
  const [sent, setSent] = useState('');
  const [busy, setBusy] = useState(false);
  const withGoogle = useQuery({ queryKey: ['google'], queryFn: googleEnabled, staleTime: Infinity });
  useMeta(TITLE[mode]);
  useEffect(() => { if (session) nav(back, { replace: true }); }, [session, back, nav]);
  if (!ready || session) return <Loading />;

  const go = (m: Mode) => { setMode(m); setError(''); setSent(''); };
  const returnUrl = `${location.origin}/entrar?volta=${encodeURIComponent(back)}`;
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get('email')).trim(), password = String(f.get('password') ?? '');
    setBusy(true); setError('');
    try {
      if (mode === 'entrar') { const { error } = await db.auth.signInWithPassword({ email, password }); if (error) throw error; }
      else if (mode === 'cadastrar') {
        const { data, error } = await db.auth.signUp({ email, password, options: { data: { name: String(f.get('name')).trim(), ...(arrival.get() && { convite: arrival.get()!.code }) }, emailRedirectTo: returnUrl } });
        if (error) throw error;
        if (!data.session) setSent(`Enviamos um link de confirmação para ${email}. Abra-o para ativar a conta. Se você já tinha cadastro, use Entrar ou recupere a senha.`);
      } else if (mode === 'link') {
        // Conta nova só pelo cadastro, onde a pessoa aceita os termos. A resposta é a mesma para não revelar quem tem conta.
        const { error } = await db.auth.signInWithOtp({ email, options: { shouldCreateUser: false, emailRedirectTo: returnUrl } });
        if (error && error.code !== 'otp_disabled') throw error;
        setSent(`Se houver uma conta com ${email}, o link para entrar chega em instantes. Ainda não tem conta? Volte e escolha Criar conta.`);
      } else {
        const { error } = await db.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/nova-senha` });
        if (error) throw error;
        setSent(`Se houver uma conta com ${email}, o link para criar uma nova senha chega em instantes.`);
      }
    } catch (err) { setError(errorText(err)); } finally { setBusy(false); }
  };
  const google = async () => {
    setError('');
    const { error } = await db.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: returnUrl } });
    if (error) setError(errorText(error));
  };
  return (
    <div className="wrap page auth">
      <div className="auth-form">
      <h1>{TITLE[mode]}</h1>
      {sent ? <div className="notice"><p>{sent}</p><p>Não chegou? Veja a caixa de spam.</p><button className="linkish" onClick={() => go('entrar')}>Voltar para entrar</button></div> : <>
        {withGoogle.data && (mode === 'entrar' || mode === 'cadastrar') && <><button className="btn btn-line btn-google" onClick={google}>
          <svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><path fill="#4285F4" d="M17.6 9.2c0-.6-.1-1.200-.2-1.700H9v3.300h4.800a4.100 4.100 0 0 1-1.800 2.700v2.200h2.900c1.700-1.600 2.700-3.900 2.700-6.500z"/><path fill="#34A853" d="M9 18c2.400 0 4.500-.8 6-2.200l-2.900-2.300a5.400 5.400 0 0 1-8.100-2.800H1v2.300A9 9 0 0 0 9 18z"/><path fill="#FBBC05" d="M4 10.700a5.400 5.400 0 0 1 0-3.400V5H1a9 9 0 0 0 0 8.100z"/><path fill="#EA4335" d="M9 3.600c1.300 0 2.500.5 3.400 1.300L15 2.300A9 9 0 0 0 1 5l3 2.300a5.400 5.400 0 0 1 5-3.700z"/></svg>
          Continuar com Google</button><p className="or">ou use seu e-mail</p></>}
        {mode === 'link' && <p className="auth-lead">Enviamos um link para o e-mail da sua conta. É só tocar nele para entrar.</p>}
        <form onSubmit={submit}>
          {mode === 'cadastrar' && <Field label="Nome" hint="Aparece nos seus anúncios">{(p) => <input {...p} name="name" autoComplete="name" required minLength={2} maxLength={80} />}</Field>}
          <Field label="E-mail">{(p) => <input {...p} name="email" type="email" autoComplete="email" required />}</Field>
          {(mode === 'entrar' || mode === 'cadastrar') && <Field label="Senha" hint={mode === 'cadastrar' ? 'Pelo menos 8 caracteres' : undefined}>{(p) => <input {...p} name="password" type="password" autoComplete={mode === 'entrar' ? 'current-password' : 'new-password'} required minLength={mode === 'cadastrar' ? 8 : undefined} />}</Field>}
          {mode === 'cadastrar' && <label className="check"><input type="checkbox" required /><span>Tenho 18 anos ou mais e aceito os <Link to="/termos" target="_blank">termos de uso</Link> e a <Link to="/privacidade" target="_blank">política de privacidade</Link>.</span></label>}
          {error && <p className="notice notice-error" role="alert">{error}</p>}
          <button className="btn" disabled={busy}>{busy ? 'Aguarde…' : mode === 'recuperar' || mode === 'link' ? 'Enviar link' : TITLE[mode]}</button>
        </form>
        {mode === 'entrar' && <><p className="or">ou</p><button className="btn btn-line btn-google" onClick={() => go('link')}>Receber link por e-mail</button></>}
        <p className="auth-links">
          {mode === 'entrar' ? <><button className="linkish" onClick={() => go('cadastrar')}>Criar conta</button><button className="linkish" onClick={() => go('recuperar')}>Esqueci a senha</button></> : <button className="linkish" onClick={() => go('entrar')}>{mode === 'cadastrar' ? 'Já tenho conta' : 'Entrar com senha'}</button>}
        </p>
      </>}
      </div>
      <img className="auth-photo tent" src={pilhas} width={900} height={675} alt="" />
    </div>
  );
}
