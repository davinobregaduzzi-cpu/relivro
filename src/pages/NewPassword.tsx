import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Empty, Field, Loading, useFeedback, useMeta } from '../components/ui';
import { useAuth } from '../lib/auth';
import { db, errorText } from '../lib/supabase';

export default function NewPassword() {
  useMeta('Nova senha');
  const { session, ready } = useAuth();
  const { toast } = useFeedback();
  const nav = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (!ready) return <Loading />;
  if (!session) return <div className="wrap page"><Empty title="Este link venceu ou já foi usado" action={{ to: '/entrar', label: 'Pedir novo link' }}>Na tela de entrada, toque em “Esqueci a senha”.</Empty></div>;
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get('a') !== f.get('b')) return setError('As senhas não são iguais.');
    setBusy(true);
    const { error } = await db.auth.updateUser({ password: String(f.get('a')) });
    setBusy(false);
    if (error) return setError(errorText(error));
    toast('Senha alterada.');
    nav('/conta');
  };
  return (
    <div className="wrap page narrow auth-form"><h1>Nova senha</h1>
      <form onSubmit={submit}>
        <Field label="Nova senha" hint="Pelo menos 8 caracteres">{(p) => <input {...p} name="a" type="password" autoComplete="new-password" required minLength={8} />}</Field>
        <Field label="Repita a nova senha" error={error}>{(p) => <input {...p} name="b" type="password" autoComplete="new-password" required minLength={8} />}</Field>
        <button className="btn" disabled={busy}>Salvar senha</button>
      </form>
    </div>
  );
}
