import { useEffect, useState } from 'react';
import { Navigate, Outlet, Link } from 'react-router-dom';
import autenticacao from '../../services/autenticacaoService';
import { obterToken } from '../../services/sessao';

export default function RotaPrivadaLayout() {
    const [estado, setEstado] = useState('carregando');
    const [usuarioId, setUsuarioId] = useState(null);
    const token = obterToken();
    useEffect(() => {
        let ativo = true;
        if (token) autenticacao.sessao().then(({ data }) => {
            if (ativo) { setUsuarioId(data); setEstado('valido'); }
        }).catch(() => { if (ativo) setEstado('erro'); });
        return () => { ativo = false; };
    }, [token]);
    if (!token) return <Navigate to="/login" replace />;
    if (estado === 'erro') return <main className="screen-message"><h1>Não foi possível conectar</h1><p>Confira se a API está em execução.</p><button className="btn btn-primary" onClick={() => location.reload()}>Tentar novamente</button><Link to="/login">Voltar ao login</Link></main>;
    return estado === 'valido' ? <Outlet context={usuarioId} /> : <main className="screen-message" role="status">Preparando sua sessão…</main>;
}
