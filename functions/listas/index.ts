import { withMeta, type Env } from '../_lib';

export const onRequestGet: PagesFunction<Env> = (ctx) => withMeta(ctx, {
  title: 'Listas de material escolar de Niterói por escola | ReLê',
  description: 'Encontre a lista de livros da escola em Niterói, separada por série, e veja quais já têm usado à venda.',
}, true);
