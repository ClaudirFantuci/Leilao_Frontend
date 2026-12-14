import { useState } from 'react';
import { Link, useOutletContext, useNavigate } from 'react-router-dom';
import api from '../../config/axiosConfig';
import autenticacao from '../../services/autenticacaoService';
import { limparSessao } from '../../services/sessao';
import { erroApi } from '../../services/publico';
import { CabecalhoPublico } from '../catalogo/Compartilhado';
import Formulario from './Formulario';
import './Painel.css';
export default function Conta() {
  const usuario = useOutletContext(),
    navigate = useNavigate();
  const [mensagem, setMensagem] = useState(''),
    [ocupado, setOcupado] = useState(false);
  async function salvar(dados) {
    setOcupado(true);
    try {
      await api.put('/conta', { nome: dados.nome, email: dados.email });
      setMensagem('Dados salvos.');
      if (dados.email !== usuario.email) {
        limparSessao();
        navigate('/login');
      }
    } catch (e) {
      setMensagem(erroApi(e));
    } finally {
      setOcupado(false);
    }
  }
  async function sair() {
    setOcupado(true);
    try {
      await autenticacao.enviar('sair', {});
      encerrarSessaoLocal();
    } catch (e) {
      setMensagem(erroApi(e));
      setOcupado(false);
    }
  }
  function encerrarSessaoLocal() {
    limparSessao();
    navigate('/login');
  }
  return (
    <>
      <CabecalhoPublico />
      <main className="catalog-container">
        <div className="catalog-heading">
          <h1>Minha conta</h1>
          <div className="admin-actions">
            <Link className="btn btn-secondary" to="/senha">
              Trocar senha
            </Link>
            <button className="btn btn-secondary" disabled={ocupado} onClick={sair}>
              Sair
            </button>
          </div>
        </div>
        <p>Perfis: {usuario.perfis.join(', ') || 'Nenhum perfil atribuído'}</p>
        {mensagem && (
          <p className="notice" role="status">
            {mensagem}
          </p>
        )}
        <Formulario
          titulo="Seus dados"
          inicial={usuario}
          campos={[
            { name: 'nome', label: 'Nome', required: true, maxLength: 120 },
            { name: 'email', label: 'E-mail', type: 'email', required: true, maxLength: 254 },
          ]}
          salvar={salvar}
          cancelar={() => navigate('/')}
          ocupado={ocupado}
        />
        {(usuario.perfis.includes('ADMIN') || usuario.perfis.includes('VENDEDOR')) && (
          <Link className="btn btn-primary" to="/painel/leiloes">
            Abrir painel
          </Link>
        )}
      </main>
    </>
  );
}
