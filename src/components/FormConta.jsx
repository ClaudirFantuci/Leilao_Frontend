import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import autenticacao from '../services/autenticacaoService';
import { salvarToken, limparSessao } from '../services/sessao';
import { Marca } from './header/Header';
import './FormConta.css';

const titulos = {
  login: 'Bom ter você de volta.',
  cadastro: 'Seu próximo carro começa aqui.',
  recuperar: 'Vamos recuperar seu acesso.',
  redefinir: 'Escolha sua nova senha.',
  senha: 'Cuide da sua conta.',
};
const descricoes = {
  login: 'Entre para acompanhar os leilões e fazer seus lances.',
  cadastro: 'Crie sua conta para anunciar e participar dos leilões.',
  recuperar: 'Informe o e-mail cadastrado para receber um código.',
  redefinir: 'Use o código recebido por e-mail para continuar.',
  senha: 'Confirme sua senha atual para definir uma nova.',
};
const botoes = {
  login: 'Entrar na minha conta',
  cadastro: 'Criar minha conta',
  recuperar: 'Enviar código',
  redefinir: 'Salvar nova senha',
  senha: 'Alterar senha',
};
const regras = [
  [/.{8}/u, '8 caracteres'],
  [/[A-Z]/, 'maiúscula'],
  [/[a-z]/, 'minúscula'],
  [/\d/, 'número'],
  [/[^\p{L}\p{N}\s]/u, 'símbolo'],
];

export default function FormConta({ acao }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [senha, setSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [visivel, setVisivel] = useState(false);
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const validar = ['cadastro', 'senha', 'redefinir'].includes(acao);
  const confirmar = acao === 'senha' || acao === 'redefinir';
  const invalida =
    validar && (regras.some(([regex]) => !regex.test(senha)) || new TextEncoder().encode(senha).length > 72);

  async function enviar(event) {
    event.preventDefault();
    if (ocupado) return;
    const dados = Object.fromEntries(new FormData(event.currentTarget));
    if (dados.email) dados.email = dados.email.trim().toLowerCase();
    setOcupado(true);
    setMensagem('');
    setErro(false);
    try {
      const { data } = await autenticacao.enviar(acao, dados);
      if (acao === 'login') {
        salvarToken(data.token);
        navigate(location.state?.retorno || '/', { replace: true });
      } else if (acao === 'recuperar')
        setMensagem('Se o e-mail estiver cadastrado, você receberá um código válido por 15 minutos.');
      else if (confirmar) {
        limparSessao();
        navigate('/login?senha=alterada', { replace: true });
      } else setMensagem('Solicitação concluída. Se os dados forem válidos, você poderá acessar sua conta.');
    } catch (falha) {
      setErro(true);
      setMensagem(
        falha.response?.data?.detalhes?.join(' · ') ||
          falha.response?.data?.mensagem ||
          'Não foi possível conectar. Confira sua conexão e tente novamente.',
      );
    } finally {
      setOcupado(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-aside">
        <Marca />
        <div className="auth-story">
          <span className="eyebrow">Leilão de carros</span>
          <h2>
            Novos caminhos.
            <br />
            Boas oportunidades.
          </h2>
          <p>Encontre o carro que combina com o seu próximo capítulo.</p>
        </div>
        <span className="auth-photo-credit">Foto ilustrativa · Unsplash</span>
      </section>
      <section className="auth-main">
        <div className="auth-mobile-brand">
          <Marca />
        </div>
        <div className="auth-form-wrap">
          {acao !== 'login' && (
            <Link className="back-link" to={acao === 'senha' ? '/leiloes' : '/login'}>
              ← Voltar
            </Link>
          )}
          <span className="eyebrow">{acao === 'login' ? 'Sua conta' : 'Leilão de carros'}</span>
          <h1>{titulos[acao]}</h1>
          <p className="text-muted">{descricoes[acao]}</p>
          <form className="conta" onSubmit={enviar}>
            <fieldset disabled={ocupado}>
              {acao === 'cadastro' && (
                <label>
                  Nome completo
                  <input
                    name="nome"
                    autoComplete="name"
                    required
                    maxLength={120}
                    placeholder="Como podemos chamar você?"
                  />
                </label>
              )}
              {acao !== 'senha' && (
                <label>
                  E-mail
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                    placeholder="voce@exemplo.com"
                  />
                </label>
              )}
              {acao === 'redefinir' && (
                <label>
                  Código de recuperação
                  <input
                    name="codigo"
                    autoComplete="one-time-code"
                    required
                    maxLength={64}
                    placeholder="Cole o código recebido"
                  />
                </label>
              )}
              {acao === 'senha' && (
                <label>
                  Senha atual
                  <input
                    name="atual"
                    type="password"
                    autoComplete="current-password"
                    required
                    maxLength={72}
                  />
                </label>
              )}
              {acao !== 'recuperar' && (
                <label>
                  {confirmar ? 'Nova senha' : 'Senha'}
                  <span className="password-input">
                    <input
                      name="senha"
                      type={visivel ? 'text' : 'password'}
                      autoComplete={validar ? 'new-password' : 'current-password'}
                      required
                      maxLength={72}
                      value={senha}
                      onChange={(e) => setSenha(e.target.value)}
                      placeholder="Digite sua senha"
                    />
                    <button type="button" aria-pressed={visivel} onClick={() => setVisivel(!visivel)}>
                      {visivel ? 'Ocultar' : 'Mostrar'}
                    </button>
                  </span>
                </label>
              )}
              {validar && (
                <ul className="password-rules" aria-label="Requisitos da senha">
                  {regras.map(([regex, texto]) => (
                    <li key={texto} className={regex.test(senha) ? 'rule-ok' : ''}>
                      {regex.test(senha) ? '✓' : '○'} {texto}
                    </li>
                  ))}
                </ul>
              )}
              {confirmar && (
                <label>
                  Confirmar nova senha
                  <input
                    type="password"
                    autoComplete="new-password"
                    required
                    value={confirmacao}
                    maxLength={72}
                    onChange={(e) => setConfirmacao(e.target.value)}
                  />
                </label>
              )}
              {confirmar && confirmacao && senha !== confirmacao && (
                <small className="field-error" role="status">
                  As senhas precisam ser iguais.
                </small>
              )}
              {acao === 'login' && (
                <Link className="forgot-link" to="/recover">
                  Esqueci minha senha
                </Link>
              )}
              {mensagem && (
                <p className={'notice' + (erro ? ' notice-error' : '')} role={erro ? 'alert' : 'status'}>
                  {mensagem}
                </p>
              )}
              <button
                className="btn btn-primary btn-full"
                disabled={ocupado || invalida || (confirmar && senha !== confirmacao)}
              >
                {ocupado ? 'Aguarde…' : botoes[acao]} <span aria-hidden="true">→</span>
              </button>
            </fieldset>
          </form>
          {acao === 'login' && (
            <p className="auth-bottom">
              Primeira vez por aqui? <Link to="/register">Criar conta</Link>
            </p>
          )}
          {acao === 'cadastro' && (
            <p className="auth-bottom">
              Já tem uma conta? <Link to="/login">Entrar</Link>
            </p>
          )}
          {acao === 'recuperar' && (
            <Link className="auth-bottom" to="/reset">
              Já tenho um código
            </Link>
          )}
        </div>
        <span className="auth-footer">Lance · Leilão de carros</span>
      </section>
    </main>
  );
}
