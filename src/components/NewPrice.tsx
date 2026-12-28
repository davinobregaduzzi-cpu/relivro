import type { NewPriceRow } from '../lib/api';
import { date, money } from '../lib/format';

/** Preço do livro novo, sempre com a loja, o link e a data. Com o preço do usado, mostra a diferença. */
export const NewPrice = ({ price: p, used }: { price?: NewPriceRow; used?: number }) => p ? (
  <p className="new-price">Novo: <b>{money(p.price_cents)}</b> na <a href={p.url} target="_blank" rel="noopener nofollow">{p.store}</a>, visto em {date(p.checked_on)}.
    {used !== undefined && used < p.price_cents && <strong> Usado sai {money(p.price_cents - used)} mais barato.</strong>}</p>
) : null;
