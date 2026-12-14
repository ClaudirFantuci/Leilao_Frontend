import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../config/axiosConfig';
import { moeda, erroApi } from '../../services/publico';
import { useSessao } from '../../hooks/useSessao';

export default function FormLance({ leilao, atualizar }) {
  const { usuario, carregando, erro, atualizar: verificarSessao } = useSessao();
  const minimoCentavos =
    Math.round(Number(leilao.lances.length ? leilao.precoAtual : leilao.lanceMinimo) * 100) +
    (leilao.lances.length ? Math.round(Number(leilao.valorIncremento) * 100) : 0);
  const [valor, setValor] = useState((minimoCentavos / 100).toFixed(2));
  const [editado, setEditado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [mensagem, setMensagem] = useState('');
  const [falhou, setFalhou] = useState(false);
  const [agora, setAgora] = useState(Date.now());
  useEffect(() => {
    if (!editado) setValor((minimoCentavos / 100).toFixed(2));
  }, [minimoCentavos, editado]);
  useEffect(() => {
    const timer = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const aberto =
    leilao.status === 'ABERTO' &&
    new Date(leilao.dataHoraInicio).getTime() <= agora &&
    agora < new Date(leilao.dataHoraFim).getTime();
  const permitido = usuario?.perfis.some((p) => ['ADMIN', 'COMPRADOR'].includes(p));
  const valorCentavos = Math.round(Number(valor) * 100);
  const invalido =
    !valor ||
    !Number.isFinite(valorCentavos) ||
    valorCentavos < minimoCentavos ||
    Number(valor) > 999999999999.99;
  async function enviar(evento) {
    evento.preventDefault();
    if (enviando || invalido || !aberto) return;
    setEnviando(true);
    setMensagem('');
    setFalhou(false);
    try {
      await api.post('/lance', { leilao: { id: leilao.id }, valorLance: Number(valor) });
      setMensagem('Lance registrado!');
      setEditado(false);
      await atualizar();
    } catch (e) {
      setMensagem(erroApi(e));
      setFalhou(true);
      await atualizar();
    } finally {
      setEnviando(false);
    }
  }
  if (!aberto)
    return (
      <p className="notice">
        {agora < new Date(leilao.dataHoraInicio).getTime()
          ? 'Os lances começam na data de abertura.'
          : 'Este leilão não está recebendo lances.'}
      </p>
    );
  if (carregando) return <p role="status">Verificando sua sessão…</p>;
  if (erro)
    return (
      <div className="notice notice-error" role="alert">
        Não foi possível verificar sua sessão.
        <button className="btn btn-secondary" onClick={verificarSessao}>
          Tentar novamente
        </button>
      </div>
    );
  if (!usuario)
    return (
      <Link className="btn btn-primary btn-full" to="/login" state={{ retorno: '/leiloes/' + leilao.id }}>
        Entrar para dar lance ↗
      </Link>
    );
  if (usuario.id === leilao.publicador.id)
    return <p className="notice">Você é o responsável por este leilão e não pode dar lance nele.</p>;
  if (!permitido) return <p className="notice">Sua conta precisa do perfil COMPRADOR para participar.</p>;
  return (
    <form className="bid-form" onSubmit={enviar}>
      <label htmlFor="valor-lance">
        Seu lance (R$)
        <input
          id="valor-lance"
          name="valor"
          type="number"
          min={(minimoCentavos / 100).toFixed(2)}
          max="999999999999.99"
          step="0.01"
          required
          value={valor}
          disabled={enviando}
          aria-describedby="lance-minimo"
          onChange={(e) => {
            setValor(e.target.value);
            setEditado(true);
          }}
        />
      </label>
      <small id="lance-minimo">Próximo lance a partir de {moeda(minimoCentavos / 100)}.</small>
      {editado && invalido && (
        <small className="field-error" role="status">
          Informe pelo menos o valor mínimo atual.
        </small>
      )}
      <button className="btn btn-primary btn-full" disabled={enviando || invalido}>
        {enviando ? 'Enviando…' : 'Confirmar lance'}
      </button>
      {mensagem && (
        <p className={'notice' + (falhou ? ' notice-error' : '')} role={falhou ? 'alert' : 'status'}>
          {mensagem}
        </p>
      )}
    </form>
  );
}
