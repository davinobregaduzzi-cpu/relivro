import { NavLink, Route, Routes } from 'react-router-dom';
import { Empty, Loading, useMeta } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { AdminListings } from './Listings';
import { AdminLists } from './ListEditor';
import { Messages, Overview, Prices, Reports, Settings, Suggestions, Users } from './Moderation';
import { AdminSchools, SchoolAdmin } from './Schools';

const TABS = [['', 'Visão geral'], ['denuncias', 'Denúncias'], ['anuncios', 'Anúncios'], ['usuarios', 'Usuários'], ['escolas', 'Escolas e listas'], ['precos', 'Preço do novo'], ['sugestoes', 'Sugestões'], ['mensagens', 'Mensagens'], ['ajustes', 'Ajustes']];

export default function Admin() {
  useMeta('Administração');
  const { isAdmin, adminReady } = useAuth();
  if (!adminReady) return <Loading />;
  // A tela só organiza o trabalho; quem protege os dados é o banco (RLS e funções admin_*).
  if (!isAdmin) return <div className="wrap page"><Empty title="Área restrita à administração" action={{ to: '/', label: 'Ir para o início' }} /></div>;
  return (
    <div className="wrap page admin">
      <nav className="admin-nav" aria-label="Administração">{TABS.map(([to, label]) => <NavLink key={to} end={!to} to={`/admin${to && `/${to}`}`}>{label}</NavLink>)}</nav>
      <div className="admin-main"><Routes>
        <Route index element={<Overview />} />
        <Route path="denuncias" element={<Reports />} />
        <Route path="anuncios" element={<AdminListings />} />
        <Route path="usuarios" element={<Users />} />
        <Route path="escolas" element={<AdminSchools />} />
        <Route path="escolas/:id" element={<SchoolAdmin />} />
        <Route path="listas/:id" element={<AdminLists />} />
        <Route path="precos" element={<Prices />} />
        <Route path="sugestoes" element={<Suggestions />} />
        <Route path="mensagens" element={<Messages />} />
        <Route path="ajustes" element={<Settings />} />
        <Route path="*" element={<Empty title="Seção não encontrada" action={{ to: '/admin', label: 'Visão geral' }} />} />
      </Routes></div>
    </div>
  );
}
