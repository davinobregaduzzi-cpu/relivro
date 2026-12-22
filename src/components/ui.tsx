import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { errorText } from '../lib/supabase';

export const Loading = ({ label = 'Carregando' }: { label?: string }) => (
  <div className="loading" role="status"><span className="loading-books" aria-hidden="true"><i /><i /><i /></span>{label}…</div>
);
export const Failure = ({ error, retry }: { error: unknown; retry?: () => void }) => (
  <div className="notice notice-error" role="alert"><p>{errorText(error)}</p>{retry && <button className="btn btn-line" onClick={retry}>Tentar de novo</button>}</div>
);
export const Empty = ({ title, children, action }: { title: string; children?: ReactNode; action?: { to: string; label: string } }) => (
  <div className="empty"><h2>{title}</h2>{children && <p>{children}</p>}{action && <Link className="btn" to={action.to}>{action.label}</Link>}</div>
);

/** Rótulo, campo, dica e erro ligados entre si para leitores de tela. */
export function Field({ label, hint, error, optional, children }: {
  label: string; hint?: ReactNode; error?: string; optional?: boolean;
  children: (p: { id: string; 'aria-describedby'?: string; 'aria-invalid'?: true }) => ReactNode;
}) {
  const id = useId();
  const note = error || hint;
  return (
    <div className={`field${error ? ' field-bad' : ''}`}>
      <label htmlFor={id}>{label}{optional && <span className="optional"> (opcional)</span>}</label>
      {children({ id, 'aria-describedby': note ? `${id}-n` : undefined, 'aria-invalid': error ? true : undefined })}
      {note && <p className="field-note" id={`${id}-n`}>{note}</p>}
    </div>
  );
}

export function Dialog({ open, onClose, title, children }: { open: boolean; onClose(): void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const d = ref.current;
    if (open && !d?.open) d?.showModal();
    if (!open && d?.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className="dialog" aria-labelledby={id} onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      {open && <div className="dialog-in"><h2 id={id}>{title}</h2>{children}</div>}
    </dialog>
  );
}

interface Ask { title: string; body: string; action: string; danger?: boolean }
interface Feedback { toast(text: string, bad?: boolean): void; confirm(a: Ask): Promise<boolean> }
const Ctx = createContext<Feedback>(null!);
export const useFeedback = () => useContext(Ctx);

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<{ text: string; bad?: boolean; n: number }>();
  const [ask, setAsk] = useState<Ask>();
  const answer = useRef<(v: boolean) => void>(undefined);
  const toast = useCallback((text: string, bad?: boolean) => setMsg({ text, bad, n: Date.now() }), []);
  const confirm = useCallback((a: Ask) => new Promise<boolean>((ok) => { answer.current = ok; setAsk(a); }), []);
  const close = (v: boolean) => { answer.current?.(v); answer.current = undefined; setAsk(undefined); };
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(undefined), 6000);
    return () => clearTimeout(t);
  }, [msg]);
  return (
    <Ctx.Provider value={{ toast, confirm }}>
      {children}
      <div className="toast-area" role="status" aria-live="polite">{msg && <div key={msg.n} className={`toast${msg.bad ? ' toast-bad' : ''}`}>{msg.text}<button onClick={() => setMsg(undefined)} aria-label="Fechar aviso">×</button></div>}</div>
      <Dialog open={Boolean(ask)} onClose={() => close(false)} title={ask?.title ?? ''}>
        <p>{ask?.body}</p>
        <div className="row-end">
          <button className="btn btn-line" onClick={() => close(false)}>Cancelar</button>
          <button className={`btn${ask?.danger ? ' btn-danger' : ''}`} onClick={() => close(true)}>{ask?.action}</button>
        </div>
      </Dialog>
    </Ctx.Provider>
  );
}

export function useMeta(title: string, description?: string) {
  useEffect(() => {
    document.title = title === 'ReLivro' ? 'ReLivro: livros escolares usados em Niterói' : `${title} | ReLivro`;
    if (description) document.querySelector('meta[name=description]')?.setAttribute('content', description);
  }, [title, description]);
}
