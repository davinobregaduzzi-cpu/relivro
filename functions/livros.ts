import { withMeta, type Env } from './_lib';

export const onRequestGet: PagesFunction<Env> = (ctx) => withMeta(ctx, {
  title: 'Livros escolares usados à venda em Niterói | ReLê',
  description: 'Livros didáticos e paradidáticos usados à venda em Niterói. Filtre por série, escola e preço e fale com quem vende pelo WhatsApp.',
}, true);
