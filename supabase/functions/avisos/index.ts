// Envia os e-mails de "Me avise quando aparecer" que estão na fila.
// Segredos no Supabase: BREVO_API_KEY e AVISO_REMETENTE (endereço já confirmado no Brevo). Nunca no código.
// Quem publica só dispara o envio: a fila, os textos e os destinos vêm do banco, nunca do pedido.
const env = (k: string) => Deno.env.get(k) ?? '';
const SITE = env('SITE_URL') || 'https://releniteroi.pages.dev';
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

interface Hit { alert_id: string; listing_id: string; email: string; title: string; slug: string; token: string }
async function rpc<T>(fn: string, body: object): Promise<T> {
  const key = env('SUPABASE_SERVICE_ROLE_KEY');
  const r = await fetch(`${env('SUPABASE_URL')}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`${fn}: ${r.status}`);
  const text = await r.text();
  return (text ? JSON.parse(text) : null) as T;
}

export function message(h: Hit) {
  const ad = `${SITE}/livro/${h.slug}`, stop = `${SITE}/cancelar-aviso?t=${h.token}`;
  return {
    subject: `Apareceu no ReLê: ${h.title}`,
    textContent: `Oi! Anunciaram no ReLê o livro que você estava esperando: ${h.title}.\n\nVer o anúncio: ${ad}\n\nVocê pediu este aviso no ReLê. Para não receber mais sobre este livro: ${stop}`,
    htmlContent: `<div style="font:16px/1.6 Arial,sans-serif;color:#343a35;max-width:34rem"><p>Oi! Anunciaram no ReLê o livro que você estava esperando:</p><p style="font-size:20px"><strong>${esc(h.title)}</strong></p><p><a href="${ad}" style="display:inline-block;background:#526b59;color:#fff;padding:12px 24px;border-radius:99px;text-decoration:none">Ver o anúncio</a></p><p style="font-size:13px;color:#5f675f">Você pediu este aviso no ReLê. <a href="${stop}">Não quero mais aviso deste livro</a></p></div>`,
  };
}

export async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  const key = env('BREVO_API_KEY'), from = env('AVISO_REMETENTE');
  if (!key || !from) return Response.json({ enviados: 0, motivo: 'envio desligado' }, { headers: cors });
  const hits = await rpc<Hit[]>('take_alert_emails', { p_limit: 40 });
  let sent = 0;
  for (const h of hits) {
    try {
      const r = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST', headers: { 'api-key': key, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(10000),
        body: JSON.stringify({ sender: { name: 'ReLê', email: from }, to: [{ email: h.email }], ...message(h) }),
      });
      if (!r.ok) throw new Error(String(r.status));
      sent++;
    } catch (e) {
      console.error('Aviso não enviado', (e as Error).message); // sem e-mail no registro
      await rpc('return_alert_email', { p_alert: h.alert_id, p_listing: h.listing_id });
    }
  }
  return Response.json({ enviados: sent }, { headers: cors });
}
Deno.serve(handler);
