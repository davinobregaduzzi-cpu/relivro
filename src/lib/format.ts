export const money = (cents: number) =>
  cents === 0 ? 'Doação' : (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

/** "35", "35,5", "1.200,00", "35.90" ou "35 reais" em centavos. null se não for um valor válido. */
export function parseMoney(s: string): number | null {
  let t = s.replace(/\s|r\$|reais|real/gi, '').replace(/[,.]-?$/, '');
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  return /^\d+(\.\d{1,2})?$/.test(t) ? Math.round(Number(t) * 100) : null;
}

/** Datas "AAAA-MM-DD" são lidas como dia local, sem recuar por causa do fuso. */
export const date = (iso: string) => new Date(iso.length === 10 ? `${iso}T12:00:00` : iso).toLocaleDateString('pt-BR');

export function ago(iso: string) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 864e5);
  if (days < 1) return 'hoje';
  if (days === 1) return 'ontem';
  return days < 30 ? `há ${days} dias` : `em ${date(iso)}`;
}

/** Celular brasileiro no formato 55DDD9XXXXXXXX. Sem DDD, vale o 21, de Niterói. null se for inválido. */
export function parseWhatsapp(s: string): string | null {
  let d = s.replace(/\D/g, '').replace(/^0+/, '');
  if (/^9\d{8}$/.test(d)) d = `21${d}`;
  if (d.length === 11) d = `55${d}`;
  return /^55[1-9][0-9]9[0-9]{8}$/.test(d) ? d : null;
}
export const showWhatsapp = (d: string) => d.replace(/^55(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');

/** Mesmo algoritmo do banco: aceita ISBN-10 ou 13 e devolve ISBN-13. */
export function isbn13(input: string): string | null {
  const s = input.replace(/[^0-9Xx]/g, '').toUpperCase();
  const check = (d: string) => (10 - ([...d.slice(0, 12)].reduce((a, c, i) => a + Number(c) * (i % 2 ? 3 : 1), 0) % 10)) % 10;
  if (/^\d{9}[\dX]$/.test(s)) {
    if ([...s].reduce((a, c, i) => a + (c === 'X' ? 10 : Number(c)) * (10 - i), 0) % 11) return null;
    const b = `978${s.slice(0, 9)}`;
    return b + check(b);
  }
  return /^97[89]\d{10}$/.test(s) && check(s) === Number(s[12]) ? s : null;
}

/** Só aceita caminhos internos, para o login não redirecionar a outro site. */
export const safePath = (p: string | null) => (p && /^\/(?![/\\])/.test(p) ? p : '/');
export const plural = (n: number, one: string, many: string) => `${n.toLocaleString('pt-BR')} ${n === 1 ? one : many}`;
