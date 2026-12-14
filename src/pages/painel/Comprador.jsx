import { useEffect, useState } from 'react';
import { Link, Navigate, useOutletContext } from 'react-router-dom';
import api from '../../config/axiosConfig';
import { moeda, dataHora, erroApi } from '../../services/publico';
import ImagemLeilao, { enderecoImagem } from '../../components/ImagemLeilao';
import { CabecalhoPublico, Esqueleto, Falha, Paginador, Rodape } from '../catalogo/Compartilhado';

function Carro({ participacao }) {
  const { leilao, meuLance, venceu } = participacao;
  const aberto = leilao.status === 'ABERTO';
  const cancelado = leilao.status === 'CANCELADO';
  const lider = Number(meuLance) === Number(leilao.precoAtual);
  const resultado = cancelado
    ? 'Cancelado'
    : venceu
      ? 'Você ganhou!'
      : aberto
        ? lider
          ? 'Seu lance está na frente'
          : 'Lance superado'
        : 'Encerrado';
  return (
    <li className="auction-card">
      <div className="auction-cover">
        {!cancelado && (
          <ImagemLeilao src={enderecoImagem(leilao.imagens[0]?.url)} alt={leilao.titulo} loading="lazy" />
        )}
        <span className="status-chip">{resultado}</span>
      </div>
      <div className="auction-body">
        <span className="eyebrow">{leilao.categoria.nome}</span>
        <h3>{leilao.titulo}</h3>
        <div className="auction-price">
          <small>Meu maior lance</small>
          <strong>{moeda(meuLance)}</strong>
        </div>
        {!cancelado && (
          <p>
            {aberto ? 'Maior lance' : 'Lance vencedor'} · {moeda(leilao.precoAtual)}
          </p>
        )}
        {!cancelado && (
          <p className="auction-end">
            {aberto ? 'Termina em' : 'Encerrado em'} {dataHora(leilao.dataHoraFim)}
          </p>
        )}
        {!cancelado && (
          <Link className="btn btn-primary btn-full" to={'/leiloes/' + leilao.id}>
            {aberto ? 'Acompanhar leilão' : 'Ver resultado'}
          </Link>
        )}
      </div>
    </li>
  );
}

export default function Comprador({ ganhos = false }) {
  const usuario = useOutletContext();
  if (!usuario.perfis.some((p) => ['COMPRADOR', 'ADMIN'].includes(p)))
    return <Navigate to="/conta" replace />;
  return <Participacoes key={usuario.id + '-' + ganhos} ganhos={ganhos} nome={usuario.nome} />;
}

function Participacoes({ ganhos, nome }) {
  const [termo, setTermo] = useState('');
  const [page, setPage] = useState(0);
  const [dados, setDados] = useState(null);
  const [erro, setErro] = useState('');
  const [versao, setVersao] = useState(0);
  const atualizar = () => setVersao((v) => v + 1);

  useEffect(() => {
    const controller = new AbortController();
    setDados(null);
    setErro('');
    const timer = setTimeout(() => {
      api
        .get('/conta/leiloes', { params: { ganhos, termo, page, size: 12 }, signal: controller.signal })
        .then((r) => {
          if (!controller.signal.aborted) setDados(r.data);
        })
        .catch((e) => {
          if (!controller.signal.aborted) setErro(erroApi(e));
        });
    }, 250);
    window.addEventListener('focus', atualizar);
    return () => {
      controller.abort();
      clearTimeout(timer);
      window.removeEventListener('focus', atualizar);
    };
  }, [ganhos, termo, page, versao]);

  return (
    <>
      <CabecalhoPublico />
      <main className="catalog-container">
        <div className="catalog-heading">
          <div>
            <span className="eyebrow">Painel do comprador · {nome}</span>
            <h1>{ganhos ? 'Leilões que ganhei' : 'Meus lances'}</h1>
          </div>
          <Link className="btn btn-primary" to="/">
            Explorar carros
          </Link>
        </div>
        <div className="busca-comprador">
          <label>
            Buscar carro
            <input
              type="search"
              placeholder="Marca ou modelo"
              maxLength={120}
              value={termo}
              onChange={(e) => {
                setTermo(e.target.value);
                setPage(0);
              }}
            />
          </label>
          <button className="btn btn-secondary" onClick={atualizar}>
            Atualizar
          </button>
        </div>
        <section aria-live="polite" aria-busy={!dados && !erro}>
          {erro ? (
            <Falha mensagem={erro} repetir={atualizar} />
          ) : !dados ? (
            <Esqueleto quantidade={3} />
          ) : !dados.content.length ? (
            <div className="catalog-empty">
              <h2>
                {termo
                  ? 'Nenhum carro encontrado'
                  : ganhos
                    ? 'Você ainda não ganhou um leilão'
                    : 'Você ainda não deu lances'}
              </h2>
              {termo ? (
                <button className="btn btn-secondary" onClick={() => setTermo('')}>
                  Limpar busca
                </button>
              ) : (
                <p>
                  {ganhos
                    ? 'Quando seu lance for o maior no encerramento, o carro aparecerá aqui.'
                    : 'Explore os carros e faça seu primeiro lance.'}
                </p>
              )}
            </div>
          ) : (
            <>
              <ul className="catalog-grid">
                {dados.content.map((p) => (
                  <Carro key={p.leilao.id} participacao={p} />
                ))}
              </ul>
              <Paginador pagina={page} total={dados.totalPages} alterar={setPage} />
            </>
          )}
        </section>
      </main>
      <Rodape />
    </>
  );
}
