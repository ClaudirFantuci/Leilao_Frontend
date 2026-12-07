import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import autenticacao from '../../services/autenticacaoService';

export default function RotaPrivadaLayout() {
    const [estado, setEstado] = useState('carregando');
    const [usuarioId, setUsuarioId] = useState(null);
    const token = localStorage.getItem('token');
    useEffect(() => {
        let ativo = true;
        if (token) autenticacao.sessao().then(({ data }) => {
            if (ativo) {
                setUsuarioId(data);
                setEstado('valido');
            }
        }).catch(() => {
            if (ativo) setEstado('erro');
        });
        return () => { ativo = false; };
    }, [token]);

    if (!token) return <Navigate to="/login" replace />;
    if (estado === 'erro') return <p>Falha ao verificar a sessão. <button onClick={() => location.reload()}>Tentar novamente</button></p>;
    return estado === 'valido' ? <Outlet context={usuarioId} /> : <p>Carregando sessão…</p>;
}
