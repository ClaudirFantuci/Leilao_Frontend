import ImagemLeilao, { enderecoImagem } from '../../components/ImagemLeilao';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import publico, { moeda, dataHora, erroApi } from '../../services/publico';
import { CabecalhoPublico, Esqueleto, Paginador, Falha, Rodape } from './Compartilhado';
export default function Catalogo() {
  const [params, setParams] = useSearchParams();
  const [resultado, setResultado] = useState(null),
    [categorias, setCategorias] = useState([]),
    [erro, setErro] = useState(''),
    [carregando, setCarregando] = useState(true),
    [tentativa, setTentativa] = useState(0);
  const page = Math.max(0, Number(params.get('page')) || 0);
  const termo = params.get('termo') || '',
    categoria = params.get('categoria') || '',
    anteriores = params.get('anteriores') === 'true',
    sort = params.get('sort') || 'dataHoraFim,asc';
  function filtrar(chave, valor) {
    const proximo = new URLSearchParams(params);
    proximo.delete('page');
    valor ? proximo.set(chave, valor) : proximo.delete(chave);
    setParams(proximo, { replace: true });
  }
  useEffect(() => {
    document.title = 'Carros em leilão — lance.';
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    setCarregando(true);
    setErro('');
    const timer = setTimeout(
      () =>
        Promise.all([
          publico.get('/leiloes', {
            params: { termo, categoria: categoria || undefined, anteriores, sort, page, size: 12 },
            signal: controller.signal,
          }),
          publico.get('/categorias', { params: { size: 100 }, signal: controller.signal }),
        ])
          .then(([l, c]) => {
            setResultado(l.data);
            setCategorias(c.data.content);
          })
          .catch((e) => {
            if (!controller.signal.aborted) setErro(erroApi(e));
          })
          .finally(() => {
            if (!controller.signal.aborted) setCarregando(false);
          }),
      250,
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [termo, categoria, anteriores, sort, page, tentativa]);
  return (
    <>
      <CabecalhoPublico />
      <main className="catalog-container">
        <section className="catalog-hero">
          <div>
            <span className="eyebrow">Uma nova direção começa aqui</span>
            <h1>
              Seu próximo carro.
              <br />
              <em>Seu próximo lance.</em>
            </h1>
            <p>Explore os carros, conheça cada detalhe e encontre a oportunidade que combina com você.</p>
          </div>
          <div className="hero-symbol" aria-hidden="true">
            ↗
          </div>
        </section>
        <section aria-label="Buscar leilões">
          <div className="catalog-filters">
            <label className="search-field">
              O que você procura?
              <input
                type="search"
                maxLength={120}
                placeholder="Marca, modelo ou título do leilão"
                value={termo}
                onChange={(e) => filtrar('termo', e.target.value)}
              />
            </label>
            <label>
              Categoria
              <select value={categoria} onChange={(e) => filtrar('categoria', e.target.value)}>
                <option value="">Todas as categorias</option>
                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Ordenar por
              <select value={sort} onChange={(e) => filtrar('sort', e.target.value)}>
                <option value="dataHoraFim,asc">Termina em breve</option>
                <option value="dataHoraInicio,desc">Mais recentes</option>
                <option value="lanceMinimo,asc">Menor lance inicial</option>
                <option value="dataHoraFim,desc">Término mais distante</option>
              </select>
            </label>
          </div>
          <div className="catalog-heading">
            <div>
              <span className="eyebrow">Explore as oportunidades</span>
              <h2>{anteriores ? 'Leilões anteriores' : 'Disponíveis para você'}</h2>
            </div>
            <div className="catalog-tabs">
              <button aria-pressed={!anteriores} onClick={() => filtrar('anteriores', '')}>
                Em andamento
              </button>
              <button aria-pressed={anteriores} onClick={() => filtrar('anteriores', 'true')}>
                Encerrados
              </button>
            </div>
          </div>
          <div aria-live="polite" aria-busy={carregando}>
            {carregando ? (
              <Esqueleto />
            ) : erro ? (
              <Falha mensagem={erro} repetir={() => setTentativa((t) => t + 1)} />
            ) : !resultado?.content.length ? (
              <div className="catalog-empty">
                <h2>Nenhum leilão disponível</h2>
                <p>Tente buscar outro modelo ou escolha outra categoria.</p>
                <button className="btn btn-secondary" onClick={() => setParams({})}>
                  Limpar filtros
                </button>
              </div>
            ) : (
              <>
                <p className="text-muted">
                  {resultado.totalElements}{' '}
                  {resultado.totalElements === 1 ? 'carro encontrado' : 'carros encontrados'}
                </p>
                <ul className="catalog-grid">
                  {resultado.content.map((l) => (
                    <li className="auction-card" key={l.id}>
                      <Link
                        to={'/leiloes/' + l.id}
                        tabIndex={-1}
                        aria-hidden="true"
                        className="auction-cover"
                      >
                        {l.imagens.length ? (
                          <ImagemLeilao
                            src={enderecoImagem(l.imagens[0].url)}
                            alt={'Imagem do leilão ' + l.titulo}
                            loading="lazy"
                          />
                        ) : (
                          <span>Imagem não disponível</span>
                        )}
                        <span className="status-chip">
                          {l.status === 'ABERTO' ? 'Em andamento' : 'Encerrado'}
                        </span>
                      </Link>
                      <div className="auction-body">
                        <span className="eyebrow">{l.categoria.nome}</span>
                        <h3>
                          <Link to={'/leiloes/' + l.id}>{l.titulo}</Link>
                        </h3>
                        <p className="text-muted">{l.descricao}</p>
                        <div className="auction-price">
                          {anteriores && !l.vencedor ? (
                            <strong>Sem lances</strong>
                          ) : (
                            <>
                              <small>
                                {anteriores
                                  ? 'Lance vencedor'
                                  : l.possuiLances
                                    ? 'Lance atual'
                                    : 'Lance inicial'}
                              </small>
                              <strong>{moeda(l.precoAtual)}</strong>
                            </>
                          )}
                        </div>
                        <p className="auction-end">
                          {anteriores ? 'Encerrado em' : 'Termina em'} {dataHora(l.dataHoraFim)}
                        </p>
                        <Link className="btn btn-secondary btn-full" to={'/leiloes/' + l.id}>
                          Ver detalhes <span aria-hidden="true">↗</span>
                        </Link>
                      </div>
                    </li>
                  ))}
                </ul>
                <Paginador
                  pagina={page}
                  total={resultado.totalPages}
                  alterar={(p) => {
                    const n = new URLSearchParams(params);
                    n.set('page', p);
                    setParams(n);
                  }}
                />
              </>
            )}
          </div>
        </section>
      </main>
      <Rodape />
    </>
  );
}
