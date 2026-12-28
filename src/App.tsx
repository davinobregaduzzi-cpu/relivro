import { Component, lazy, Suspense, type ReactNode } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Empty, Loading, useMeta } from './components/ui';
import { RequireAuth } from './lib/auth';
import Home from './pages/Home';

const Explore = lazy(() => import('./pages/Explore'));
const Book = lazy(() => import('./pages/Book'));
const Publish = lazy(() => import('./pages/Publish'));
const SignIn = lazy(() => import('./pages/SignIn'));
const NewPassword = lazy(() => import('./pages/NewPassword'));
const Account = lazy(() => import('./pages/Account'));
const Seller = lazy(() => import('./pages/Seller'));
const MyListings = lazy(() => import('./pages/MyListings'));
const PublishMany = lazy(() => import('./pages/PublishMany'));
const Invite = lazy(() => import('./pages/Invite'));
const Alerts = lazy(() => import('./pages/Alerts'));
const CancelAlert = lazy(() => import('./pages/Alerts').then((m) => ({ default: m.CancelAlert })));
const Favorites = lazy(() => import('./pages/Favorites'));
const Lists = lazy(() => import('./pages/Lists'));
const SchoolPage = lazy(() => import('./pages/School'));
const Contact = lazy(() => import('./pages/Contact'));
const Terms = lazy(() => import('./pages/Legal').then((m) => ({ default: m.Terms })));
const Privacy = lazy(() => import('./pages/Legal').then((m) => ({ default: m.Privacy })));
const Admin = lazy(() => import('./pages/admin/Admin'));

/** Mostra uma saída clara se uma tela falhar, por exemplo após uma nova publicação do site. */
class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed
      ? <div className="wrap page empty"><h1>Esta página não abriu</h1><p>O site pode ter sido atualizado enquanto você navegava.</p><button className="btn" onClick={() => location.reload()}>Recarregar página</button></div>
      : this.props.children;
  }
}
function NotFound() {
  useMeta('Página não encontrada');
  return <div className="wrap page"><Empty title="Página não encontrada" action={{ to: '/livros', label: 'Explorar livros' }}>O endereço pode ter mudado ou o anúncio pode ter sido excluído.</Empty></div>;
}
const priv = (el: ReactNode) => <RequireAuth>{el}</RequireAuth>;

export const App = () => (
  <Boundary>
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="livros" element={<Explore />} />
          <Route path="livro/:slug" element={<Book />} />
          <Route path="anunciar" element={priv(<Publish />)} />
          <Route path="anunciar/:slug" element={priv(<Publish />)} />
          <Route path="anunciar-varios" element={priv(<PublishMany />)} />
          <Route path="chamar" element={priv(<Invite />)} />
          <Route path="avisos" element={priv(<Alerts />)} />
          <Route path="cancelar-aviso" element={<CancelAlert />} />
          <Route path="entrar" element={<SignIn />} />
          <Route path="nova-senha" element={<NewPassword />} />
          <Route path="conta" element={priv(<Account />)} />
          <Route path="vendedor/:id" element={priv(<Seller />)} />
          <Route path="meus-anuncios" element={priv(<MyListings />)} />
          <Route path="favoritos" element={priv(<Favorites />)} />
          <Route path="listas" element={<Lists />} />
          <Route path="listas/:slug" element={<SchoolPage />} />
          <Route path="contato" element={<Contact />} />
          <Route path="termos" element={<Terms />} />
          <Route path="privacidade" element={<Privacy />} />
          <Route path="admin/*" element={priv(<Admin />)} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  </Boundary>
);
