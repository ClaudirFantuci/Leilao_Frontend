import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Marca } from '../../components/header/Header';
import { useSessao } from '../../hooks/useSessao';
import autenticacao from '../../services/autenticacaoService';
import { limparSessao } from '../../services/sessao';
import './Catalogo.css';

export function CabecalhoPublico() {
  const { carregando, token, usuario } = useSessao();
  const comprador = usuario?.perfis.some((p) => ['COMPRADOR', 'ADMIN'].includes(p));
  const gestor = usuario?.perfis.some((p) => ['VENDEDOR', 'ADMIN'].includes(p));
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [saindo, setSaindo] = useState(false);

  async function sair() {
    setSaindo(true);
    try {
      await autenticacao.enviar('sair', {});
    } catch {
      // Mesmo sem conexão, encerra o acesso nesta aba.
    } finally {
      limparSessao();
      navigate('/login', { replace: true });
    }
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <Marca />
        <nav aria-label="Navegação principal">
          <Link to="/">Explorar carros</Link>
          {comprador && (
            <>
              <NavLink end to="/comprador">
                Meus lances
              </NavLink>
              <NavLink to="/comprador/ganhos">Leilões que ganhei</NavLink>
            </>
          )}
          {gestor && <NavLink to="/painel">Meu painel</NavLink>}
          {usuario && <NavLink to="/conta">Minha conta</NavLink>}
        </nav>
        {!carregando && !token && (
          <div className="acesso-visitante">
            <Link className="btn btn-secondary" to="/login">
              Entrar
            </Link>
            <Link className="btn btn-primary" to="/register">
              Criar conta
            </Link>
          </div>
        )}
        {token && pathname !== '/conta' && (
          <div className="header-actions">
            <button type="button" className="btn btn-secondary" disabled={saindo} onClick={sair}>
              {saindo ? 'Saindo…' : 'Sair'}
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export function Esqueleto({ quantidade = 6 }) {
  return (
    <div className="catalog-grid" aria-label="Carregando leilões" role="status">
      {Array.from({ length: quantidade }, (_, i) => (
        <div key={i} className="auction-skeleton">
          <div />
          <p />
          <p />
        </div>
      ))}
    </div>
  );
}
export function Paginador({ pagina, total, alterar }) {
  if (total <= 1 && pagina === 0) return null;
  return (
    <nav className="pagination" aria-label="Paginação">
      <button className="btn btn-secondary" disabled={pagina === 0} onClick={() => alterar(pagina - 1)}>
        ← Anterior
      </button>
      <span>
        Página {pagina + 1} de {Math.max(1, total)}
      </span>
      <button
        className="btn btn-secondary"
        disabled={pagina + 1 >= total}
        onClick={() => alterar(pagina + 1)}
      >
        Próxima →
      </button>
    </nav>
  );
}
export function Falha({ mensagem, repetir }) {
  return (
    <section className="catalog-empty" role="alert">
      <h2>Não conseguimos carregar</h2>
      <p>{mensagem}</p>
      <button className="btn btn-primary" onClick={repetir}>
        Tentar novamente
      </button>
    </section>
  );
}
export function Rodape() {
  return (
    <footer className="site-footer">
      <strong>lance. Leilões de carros</strong>
      <span>Encontre seu próximo caminho.</span>
    </footer>
  );
}
