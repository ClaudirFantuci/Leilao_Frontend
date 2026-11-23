import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import autenticacao from '../services/autenticacaoService';
import './FormConta.css';

const titulos = {
    login: 'Leilão de carros', cadastro: 'Criar conta', recuperar: 'Recuperar senha',
    redefinir: 'Redefinir senha', senha: 'Alterar senha'
};
const regras = [
    [/.{6}/u, '6 caracteres'], [/[A-Z]/, 'uma letra maiúscula'], [/[a-z]/, 'uma letra minúscula'],
    [/\d/, 'um número'], [/[^\p{L}\p{N}\s]/u, 'um caractere especial']
];

export default function FormConta({ acao }) {
    const navigate = useNavigate();
    const [senha, setSenha] = useState('');
    const [confirmacao, setConfirmacao] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [ocupado, setOcupado] = useState(false);
    const validar = ['cadastro', 'senha', 'redefinir'].includes(acao);
    const faltam = validar ? regras.filter(([regex]) => !regex.test(senha)) : [];
    const confirmar = acao === 'senha' || acao === 'redefinir';

    async function enviar(event) {
        event.preventDefault();
        const dados = Object.fromEntries(new FormData(event.currentTarget));
        setOcupado(true);
        setMensagem('');
        try {
            await autenticacao.enviar(acao, dados).then(({ data }) => {
                if (acao === 'login') localStorage.setItem('token', data.token);
            });
            if (acao === 'login') navigate('/leiloes', { replace: true });
            else if (acao === 'recuperar') setMensagem('Se o e-mail estiver cadastrado, você receberá um código.');
            else setMensagem(acao === 'cadastro' ? 'Conta cadastrada.' : 'Senha alterada.');
        } catch (erro) {
            setMensagem(erro.response?.data?.detalhes?.join(' • ') || erro.response?.data?.mensagem || 'Falha na solicitação. Tente novamente.');
        } finally { setOcupado(false); }
    }

    return <form className="conta" onSubmit={enviar}>
        <h1>{titulos[acao]}</h1>
        {acao === 'cadastro' && <label>Nome<input name="nome" required /></label>}
        {acao !== 'senha' && <label>E-mail<input name="email" type="email" required /></label>}
        {acao === 'redefinir' && <label>Código recebido por e-mail<input name="codigo" required /></label>}
        {acao === 'senha' && <label>Senha atual<input name="atual" type="password" required /></label>}
        {acao !== 'recuperar' && <label>{confirmar ? 'Nova senha' : 'Senha'}<input name="senha" type="password" required value={senha} onChange={e => setSenha(e.target.value)} /></label>}
        {confirmar && <label>Confirmar senha<input type="password" required value={confirmacao} onChange={e => setConfirmacao(e.target.value)} /></label>}
        {validar && faltam.length > 0 && <small>Inclua {faltam.map(([,texto]) => texto).join(', ')}.</small>}
        {confirmar && confirmacao && senha !== confirmacao && <small>As senhas precisam ser iguais.</small>}
        <button disabled={ocupado || faltam.length > 0 || (confirmar && senha !== confirmacao)}>{ocupado ? 'Enviando…' : acao === 'login' ? 'Entrar' : titulos[acao]}</button>
        {mensagem && <p role="status">{mensagem}</p>}
        {acao === 'login' ? <><Link to="/register">Criar conta</Link><Link to="/recover">Esqueci a senha</Link></> :
            <Link to={acao === 'senha' ? '/leiloes' : '/login'}>{mensagem ? 'Voltar' : 'Cancelar'}</Link>}
        {acao === 'recuperar' && <Link to="/reset">Já tenho o código</Link>}
    </form>;
}
