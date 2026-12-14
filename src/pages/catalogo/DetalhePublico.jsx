import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import publico, { moeda, dataHora, erroApi } from '../../services/publico';
import { CabecalhoPublico, Esqueleto, Falha, Rodape } from './Compartilhado';
import { Avaliacoes } from './Vendedor';
import FormLance from './FormLance';
import ImagemLeilao, { enderecoImagem } from '../../components/ImagemLeilao';
import useLeilaoSocket from '../../hooks/useLeilaoSocket';
import { useSessao } from '../../hooks/useSessao';

export function LeilaoHeader({ leilao: l }) {
  return (
    <header className="detail-heading">
      <Link to="/">← Voltar para os carros</Link>
      <div>
        <span className="eyebrow">{l.categoria.nome}</span>
        <h1>{l.titulo}</h1>
        <span className="status-chip">{l.status === 'ABERTO' ? 'Em andamento' : 'Encerrado'}</span>
      </div>
      <p className="text-muted">
        {dataHora(l.dataHoraInicio)} → {dataHora(l.dataHoraFim)}
      </p>
    </header>
  );
}
export function LeilaoGallery({ leilao: l }) {
  const [ativa, setAtiva] = useState(0);
  const atual = l.imagens[Math.min(ativa, l.imagens.length - 1)];
  return (
    <section aria-label="Galeria do carro" className="auction-gallery">
      <div className="gallery-main">
        {atual ? (
          <ImagemLeilao src={enderecoImagem(atual.url)} alt={'Imagem do leilão ' + l.titulo} loading="lazy" />
        ) : (
          <p>Este carro ainda não tem fotos.</p>
        )}
      </div>
      <div className="gallery-thumbs">
        {l.imagens.map((foto, i) => (
          <button
            key={foto.id}
            aria-label={'Mostrar foto ' + (i + 1)}
            aria-pressed={ativa === i}
            onClick={() => setAtiva(i)}
          >
            <ImagemLeilao
              src={enderecoImagem(foto.url)}
              alt={'Foto ' + (i + 1) + ' de ' + l.titulo}
              loading="lazy"
            />
          </button>
        ))}
      </div>
    </section>
  );
}
export function LeilaoInfo({ leilao: l, atualizar, conexao }) {
  const { usuario } = useSessao();
  const gerenciar =
    usuario &&
    (usuario.perfis.includes('ADMIN') ||
      (usuario.id === l.publicador.id && usuario.perfis.includes('VENDEDOR')));
  return (
    <aside className="detail-info">
      <span className="eyebrow">
        {l.status === 'ABERTO' ? 'Sua próxima oportunidade' : 'Resultado do leilão'}
      </span>
      {l.status === 'ENCERRADO' ? (
        <div role="status" className="resultado-leilao">
          {l.vencedor ? (
            <>
              <small>Lance vencedor</small>
              <strong className="detail-price">{moeda(l.precoAtual)}</strong>
              <p className="notice">
                Vencedor: <strong>{l.vencedor.nome}</strong> · Lance #{l.vencedor.lanceId}
              </p>
            </>
          ) : (
            <p className="notice">Encerrado sem lances. Não houve vencedor.</p>
          )}
        </div>
      ) : (
        <>
          <small>{l.possuiLances ? 'Lance atual' : 'Lance inicial'}</small>
          <strong className="detail-price" aria-live="polite">
            {moeda(l.precoAtual)}
          </strong>
          <span className={'live-status ' + (conexao === 'ativo' ? 'live-online' : '')} role="status">
            {conexao === 'ativo'
              ? '● Atualização ao vivo'
              : conexao === 'indisponivel'
                ? 'Atualização ao vivo indisponível'
                : 'Reconectando atualização ao vivo…'}
          </span>
          {conexao !== 'ativo' && (
            <button className="btn btn-quiet" onClick={atualizar}>
              Atualizar valores
            </button>
          )}
        </>
      )}
      <dl>
        <div>
          <dt>Lance mínimo</dt>
          <dd>{moeda(l.lanceMinimo)}</dd>
        </div>
        <div>
          <dt>Incremento</dt>
          <dd>{moeda(l.valorIncremento)}</dd>
        </div>
        <div>
          <dt>Término</dt>
          <dd>{dataHora(l.dataHoraFim)}</dd>
        </div>
      </dl>
      {l.status === 'ABERTO' && <FormLance key={l.id} leilao={l} atualizar={atualizar} />}
      {gerenciar && (
        <Link className="btn btn-secondary btn-full manage-images" to={'/painel/leiloes?imagens=' + l.id}>
          Adicionar ou gerenciar imagens
        </Link>
      )}
      <p className="text-muted">
        Publicado por <Link to={'/vendedores/' + l.publicador.id}>{l.publicador.nome}</Link>
      </p>
    </aside>
  );
}
export function LeilaoDescription({ leilao: l }) {
  return (
    <section className="detail-section">
      <h2>Sobre este carro</h2>
      <p>{l.descricao}</p>
      <h3>Descrição completa</h3>
      <p>{l.descricaoDetalhada || 'O vendedor ainda não adicionou outros detalhes.'}</p>
    </section>
  );
}
export function LeilaoBids({ leilao: l }) {
  return (
    <section className="detail-section">
      <h2>Últimos lances</h2>
      {l.lances.length ? (
        <ul className="bid-list" aria-live="polite">
          {l.lances.map((o) => (
            <li key={o.id}>
              <strong>
                {moeda(o.valorLance)}{' '}
                {l.vencedor?.lanceId === o.id && <span className="status-chip">Vencedor</span>}
              </strong>
              <time dateTime={o.dataHora}>{dataHora(o.dataHora)}</time>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted">Nenhum lance registrado.</p>
      )}
    </section>
  );
}
export default function DetalhePublico() {
  const { id } = useParams();
  const [leilao, setLeilao] = useState(null),
    [erro, setErro] = useState(''),
    [status, setStatus] = useState(0),
    [aviso, setAviso] = useState('');
  const consulta = useRef(null),
    atual = useRef(null);
  const carregar = useCallback(async () => {
    consulta.current?.abort();
    const controller = new AbortController();
    consulta.current = controller;
    try {
      const r = await publico.get('/leiloes/' + id, { signal: controller.signal });
      setLeilao(r.data);
      atual.current = r.data;
      setErro('');
      setAviso('');
      setStatus(0);
    } catch (e) {
      if (!controller.signal.aborted) {
        if (e.response?.status === 404 || !atual.current) {
          setErro(erroApi(e));
          setStatus(e.response?.status);
        } else setAviso('Não foi possível atualizar os valores. Tente novamente antes de dar lance.');
      }
    }
  }, [id]);
  useEffect(() => {
    atual.current = null;
    setLeilao(null);
    setErro('');
    setStatus(0);
    carregar();
    return () => consulta.current?.abort();
  }, [carregar]);
  const aberto = leilao?.status === 'ABERTO';
  const conexao = useLeilaoSocket(aberto ? leilao.id : null, carregar);
  useEffect(() => {
    if (!aberto) return;
    const prazo = Date.parse(leilao.dataHoraFim) - Date.now();
    const timer = setTimeout(carregar, Math.min(2147483647, prazo > 0 ? prazo + 1000 : 30000));
    return () => clearTimeout(timer);
  }, [aberto, leilao, carregar]);
  useEffect(() => {
    if (!leilao) return;
    document.title = leilao.titulo + ' — Leilões';
    let tag = document.querySelector('meta[name="description"]');
    const criada = !tag;
    const anterior = tag?.content;
    if (!tag) {
      tag = document.createElement('meta');
      tag.name = 'description';
      document.head.appendChild(tag);
    }
    tag.content = leilao.descricao;
    return () => {
      if (criada) tag.remove();
      else tag.content = anterior;
    };
  }, [leilao?.titulo, leilao?.descricao]);
  return (
    <>
      <CabecalhoPublico />
      <main className="catalog-container">
        {status === 404 ? (
          <section className="catalog-empty">
            <h1>Leilão não encontrado</h1>
            <p>O anúncio não está disponível.</p>
            <Link to="/">Explorar outros carros</Link>
          </section>
        ) : erro ? (
          <Falha mensagem={erro} repetir={carregar} />
        ) : !leilao ? (
          <Esqueleto quantidade={2} />
        ) : (
          <>
            <LeilaoHeader leilao={leilao} />
            {aviso && (
              <p className="notice notice-error" role="alert">
                {aviso}
                <button className="btn btn-secondary" onClick={carregar}>
                  Tentar novamente
                </button>
              </p>
            )}
            <div className="detail-grid">
              <div>
                <LeilaoGallery key={leilao.id} leilao={leilao} />
                <LeilaoDescription leilao={leilao} />
                <LeilaoBids leilao={leilao} />
                <Avaliacoes vendedor={leilao.publicador.id} leilao={leilao} />
              </div>
              <LeilaoInfo leilao={leilao} atualizar={carregar} conexao={conexao} />
            </div>
          </>
        )}
      </main>
      <Rodape />
    </>
  );
}
