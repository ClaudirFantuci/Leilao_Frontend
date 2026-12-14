import { Navigate, Outlet, Link } from 'react-router-dom';
import { useSessao } from '../../hooks/useSessao';
export default function RotaPrivadaLayout() {
  const { usuario, carregando, erro, token, atualizar } = useSessao();
  if (!token) return <Navigate to="/login" replace />;
  if (erro)
    return (
      <main className="screen-message">
        <h1>Não foi possível conectar</h1>
        <p>Confira se a API está em execução.</p>
        <button className="btn btn-primary" onClick={atualizar}>
          Tentar novamente
        </button>
        <Link to="/login">Voltar ao login</Link>
      </main>
    );
  return carregando || !usuario ? (
    <main className="screen-message" role="status">
      Verificando sua sessão…
    </main>
  ) : (
    <Outlet context={usuario} />
  );
}
