import { NavLink } from 'react-router-dom';
export default function NavegacaoPainel({ admin, vendedor }) {
  return (
    <nav className="admin-nav" aria-label="Painel administrativo">
      {(admin || vendedor) && <NavLink to="/painel/leiloes">Leilões</NavLink>}
      {admin && (
        <>
          <NavLink to="/painel/categorias">Categorias</NavLink>
          <NavLink to="/painel/pessoas">Pessoas</NavLink>
          <NavLink to="/painel/perfis">Perfis</NavLink>
        </>
      )}
      <NavLink to="/conta">Minha conta</NavLink>
    </nav>
  );
}
