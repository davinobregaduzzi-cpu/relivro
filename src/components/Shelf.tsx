import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { gradesOf, STAGES, type Stage } from '../lib/constants';

// Alturas e larguras fixas: a estante parece usada, mas não muda a cada visita.
const H = [78, 86, 74, 90, 82, 94, 84, 100, 88, 80, 96, 85, 92, 99, 90, 97, 87];
const W = [46, 52, 44, 50, 56, 48, 58, 46, 54, 50, 60, 48, 54, 62, 58, 52, 64];

/** Estante em que cada lombada é uma série e leva aos livros dela. */
export function Shelf() {
  let i = 0;
  return (
    <nav className="shelf" aria-label="Livros por série">
      {(Object.keys(STAGES) as Stage[]).map((s) => (
        <div className={`shelf-stage shelf-${s}`} key={s}>
          <div className="spines">
            {gradesOf(s).map((g) => {
              const k = i++;
              return <Link key={g.id} to={`/livros?serie=${g.id}`} className="spine" style={{ '--h': `${H[k]}%`, '--w': `${W[k]}px`, '--i': k } as CSSProperties}><span>{g.short}</span></Link>;
            })}
          </div>
          <Link className="shelf-label" to={`/livros?${gradesOf(s).map((g) => `serie=${g.id}`).join('&')}`}>{STAGES[s]}</Link>
        </div>
      ))}
    </nav>
  );
}
