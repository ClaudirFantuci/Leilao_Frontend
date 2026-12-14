import { Link, NavLink, useNavigate } from 'react-router-dom';
import autenticacao from '../../services/autenticacaoService';
import { limparSessao } from '../../services/sessao';
import { useState } from 'react';
import './Header.css';

export function Marca() {
  return (
    <Link className="brand" to="/" aria-label="Lance, página inicial">
      <span className="brand-symbol" aria-hidden="true">
        ↗
      </span>
      lance<span className="brand-dot">.</span>
    </Link>
  );
}

export default function Header({ anunciar }) {
  const navigate = useNavigate();
  const [erro, setErro] = useState('');
  const [saindo, setSaindo] = useState(false);
  async function sair() {
    setSaindo(true);
    try {
      await autenticacao.enviar('sair', {});
      limparSessao();
      navigate('/login', { replace: true });
    } catch {
      setErro('Não foi possível encerrar a sessão. Tente novamente.');
    } finally {
      setSaindo(false);
    }
  }
  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <Marca />
          <nav aria-label="Navegação principal">
            <NavLink to="/">Explorar carros</NavLink>
            <NavLink to="/categorias">Categorias</NavLink>
          </nav>
          <div className="header-actions">
            <Link className="account-link" to="/senha">
              Minha conta
            </Link>
            {anunciar && (
              <button className="btn btn-primary" onClick={anunciar}>
                Anunciar carro <span aria-hidden="true">↗</span>
              </button>
            )}
            <button className="btn btn-quiet" disabled={saindo} onClick={sair}>
              {saindo ? 'Saindo…' : 'Sair'}
            </button>
          </div>
        </div>
      </header>
      {erro && (
        <p className="notice notice-error container" role="alert">
          {erro}
        </p>
      )}
    </>
  );
}
