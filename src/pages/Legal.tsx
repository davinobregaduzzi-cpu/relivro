import { Link } from 'react-router-dom';
import { useMeta } from '../components/ui';

export function Terms() {
  useMeta('Termos de uso');
  return (
    <article className="wrap page prose"><h1>Termos de uso</h1><p className="quiet">Versão de 22 de dezembro de 2026.</p>
      <h2>O que é o ReLê</h2><p>O ReLê é um espaço de anúncios de livros escolares usados em Niterói. O site não vende livros, não recebe pagamentos, não faz entregas e não cobra comissão. A negociação acontece direto entre comprador e vendedor, que respondem pelo que combinam.</p>
      <h2>Quem pode usar</h2><p>Para criar conta é preciso ter 18 anos ou mais. Estudantes menores de idade devem comprar e vender por meio de um responsável.</p>
      <h2>Regras dos anúncios</h2><ul><li>Anuncie só livros que estão com você, de preferência com fotos do próprio exemplar. A capa preenchida pelo ISBN aparece marcada como capa de catálogo.</li><li>Informe com clareza a edição, o estado e as páginas escritas ou faltando.</li><li>É proibido vender cópias, PDFs, exemplares do professor de venda proibida, livros da rede pública que devem ser devolvidos e qualquer item ilícito.</li><li>Não publique ofensas, dados de terceiros nem links enganosos.</li><li>Marque o livro como vendido assim que concluir o negócio.</li></ul>
      <h2>Segurança</h2><p>Encontre a outra pessoa em local público e movimentado, confira o livro e só então pague. Desconfie de pedidos de pagamento adiantado.</p>
      <h2>Moderação</h2><p>Qualquer pessoa com conta pode denunciar um anúncio. A equipe pode remover anúncios e suspender contas que descumpram estes termos. O motivo aparece no painel do vendedor e pode ser contestado pela <Link to="/contato">página de contato</Link>.</p>
      <h2>Listas escolares</h2><p>As listas são transcritas de documentos divulgados pelas escolas, com link e data da conferência. Podem mudar depois disso. Antes de comprar, confirme com a escola. O ReLê não tem vínculo com as instituições citadas. A indicação de que um anúncio combina com a lista é automática e não garante que a edição seja aceita.</p>
      <h2>Mudanças</h2><p>Estes termos podem ser atualizados. A data no topo indica a versão em vigor. Aplica-se a lei brasileira.</p>
    </article>
  );
}
export function Privacy() {
  useMeta('Política de privacidade');
  return (
    <article className="wrap page prose"><h1>Política de privacidade</h1><p className="quiet">Versão de 28 de dezembro de 2026, conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018).</p>
      <h2>Dados que coletamos</h2><ul><li><strong>Conta:</strong> nome, e-mail e senha criptografada. No login com Google, recebemos nome, e-mail e foto de perfil. A foto não é exibida.</li><li><strong>Perfil:</strong> bairro, apresentação e WhatsApp, quando você informa.</li><li><strong>Anúncios:</strong> dados do livro e fotos. A localização gravada na foto é apagada antes do envio.</li><li><strong>Uso:</strong> favoritos, denúncias, pedidos de contato com vendedores e contagens diárias sem identificação.</li><li><strong>Avisos de livro:</strong> o livro que você está esperando e a data em que você aceitou ser avisado.</li><li><strong>Convites:</strong> um código aleatório seu e quais contas foram criadas por ele. Não pedimos acesso aos seus contatos nem o telefone de quem você chama.</li></ul>
      <h2>Para que usamos</h2><p>Para manter sua conta, publicar anúncios, aproximar compradores e vendedores, moderar o conteúdo e responder mensagens. Não vendemos dados e não exibimos publicidade.</p>
      <h2>Quem vê o quê</h2><p>Os anúncios, com o bairro de retirada, são públicos. Nome, bairro e apresentação do perfil só aparecem para quem entrou na conta. O WhatsApp só é entregue a pessoas com conta que clicam para falar sobre um anúncio ativo, com limite diário. O e-mail é visto apenas por você e pelos administradores. O link de convite não mostra quem convidou, e quem convidou vê só quantas pessoas entraram.</p>
      <h2>Onde ficam</h2><p>Os dados ficam no Supabase (banco, autenticação e fotos) e o site é entregue pela Cloudflare. Esses fornecedores podem processar dados fora do Brasil. Para preencher um anúncio pelo ISBN, consultamos bases públicas de livros (BrasilAPI, Open Library e Google Livros) e livrarias (Martins Fontes Paulista, Livraria da Vila, Livrarias Curitiba e Leitura), enviando só o número do ISBN. Algumas capas vêm prontas dos sites da Editora do Brasil, Richmond, Oficina das Finanças, Scolados, Travessa, Disal e ACF Distribuidora, sem enviar nenhum dado seu. Ao abrir o WhatsApp ou entrar com Google, valem também as políticas dessas empresas.</p>
      <h2>Armazenamento no aparelho</h2><p>Guardamos no navegador apenas o necessário para manter você conectado e, se você favoritar um livro antes de entrar, qual foi o livro. Se você pedir um aviso antes de entrar ou chegar por um link de convite, guardamos também o livro ou o código do convite, que é apagado depois do cadastro ou deixa de valer em 30 dias. Não usamos cookies de publicidade.</p>
      <h2>Seus direitos</h2><p>Você cancela um aviso de livro em <Link to="/avisos">Avisos</Link> ou pelo link do e-mail. Pode ver e corrigir seus dados em <Link to="/conta">Minha conta</Link> e excluir a conta ali mesmo. A exclusão apaga perfil, contato, anúncios, fotos, favoritos, avisos e convites. Registros de moderação sem seus dados de contato podem ser mantidos. Outros pedidos podem ser feitos pela <Link to="/contato">página de contato</Link>.</p>
    </article>
  );
}
