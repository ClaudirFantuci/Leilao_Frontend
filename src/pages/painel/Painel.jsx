import camposPainel from './camposPainel';
import ListaPainel from './ListaPainel';
import FiltrosPainel from './FiltrosPainel';
import NavegacaoPainel from './NavegacaoPainel';
import AcoesLeilao from './AcoesLeilao';
import { useEffect, useState } from 'react';
import { Link, useOutletContext, useParams, useSearchParams, Navigate } from 'react-router-dom';
import api from '../../config/axiosConfig';
import publico, { erroApi } from '../../services/publico';
import { CabecalhoPublico } from '../catalogo/Compartilhado';
import Formulario from './Formulario';
import GestaoLeilao from './GestaoLeilao';
import PerfisPessoa from './PerfisPessoa';
import './Painel.css';
const configs = {
  leiloes: { titulo: 'Meus leilões', url: '/painel/leiloes', sort: 'id,desc' },
  categorias: { titulo: 'Categorias', url: '/painel/categorias', sort: 'nome,asc' },
  pessoas: { titulo: 'Pessoas', url: '/pessoas', sort: 'nome,asc' },
};
export default function Painel() {
  const usuario = useOutletContext(),
    { tipo = 'leiloes' } = useParams(),
    [searchParams, setSearchParams] = useSearchParams(),
    admin = usuario.perfis.includes('ADMIN'),
    vendedor = usuario.perfis.includes('VENDEDOR');
  const config = configs[tipo];
  const [resultado, setResultado] = useState(null),
    [termo, setTermo] = useState(''),
    [page, setPage] = useState(0),
    [sort, setSort] = useState(config?.sort || 'id,desc'),
    [status, setStatus] = useState(''),
    [categoria, setCategoria] = useState(''),
    [inicio, setInicio] = useState(''),
    [fim, setFim] = useState(''),
    [categorias, setCategorias] = useState([]),
    [form, setForm] = useState(null),
    [detalhe, setDetalhe] = useState(null),
    [perfis, setPerfis] = useState(null),
    [mensagem, setMensagem] = useState(''),
    [erro, setErro] = useState(''),
    [carregando, setCarregando] = useState(true),
    [ocupado, setOcupado] = useState(false),
    [versao, setVersao] = useState(0);
  const [vendedores, setVendedores] = useState([]),
    [buscando, setBuscando] = useState(false);
  const novoLeilao = tipo === 'leiloes' && !!form && !form.id;
  useEffect(() => {
    if (!admin || !novoLeilao) return;
    const controller = new AbortController();
    async function carregarVendedores() {
      setBuscando(true);
      setVendedores([]);
      try {
        const lista = [];
        for (let page = 0; ; page++) {
          const { data } = await api.get('/painel/leiloes/vendedores', {
            params: { page },
            signal: controller.signal,
          });
          lista.push(...data.content);
          if (page + 1 >= data.totalPages) break;
        }
        setVendedores(lista);
      } catch (e) {
        if (!controller.signal.aborted)
          setMensagem(
            'Não foi possível listar os vendedores. Feche e abra o cadastro para tentar novamente.',
          );
      } finally {
        if (!controller.signal.aborted) setBuscando(false);
      }
    }
    carregarVendedores();
    return () => controller.abort();
  }, [admin, novoLeilao]);
  async function mudar(item, acao) {
    const acoes = {
      abrir: ['Abrir', 'aberto'],
      encerrar: ['Encerrar', 'encerrado'],
      cancelar: ['Cancelar', 'cancelado'],
    };
    const [verbo, feito] = acoes[acao];
    const aviso =
      acao === 'cancelar'
        ? ' O leilão ficará sem vencedor.'
        : acao === 'encerrar'
          ? ' Novos lances serão bloqueados.'
          : '';
    if (!confirm(verbo + ' o leilão de ' + item.titulo + '?' + aviso)) return;
    setOcupado(true);
    try {
      await api.post('/painel/leiloes/' + item.id + '/' + acao);
      setMensagem('Leilão ' + feito + ' com sucesso.');
      setDetalhe(null);
      setPage(0);
    } catch (e) {
      setMensagem(erroApi(e));
    } finally {
      setOcupado(false);
      setVersao((v) => v + 1);
    }
  }
  function acoes(item, lista) {
    return (
      <AcoesLeilao
        item={item}
        ocupado={ocupado}
        mudar={mudar}
        editar={editar}
        imagens={(l) => setDetalhe({ ...l, aba: 'Imagens' })}
        excluir={excluir}
        detalhes={lista ? setDetalhe : null}
      />
    );
  }
  const permitido = !!config && (admin || (tipo === 'leiloes' && vendedor));
  useEffect(() => {
    setPage(0);
    setForm(null);
    setDetalhe(null);
    setPerfis(null);
    setTermo('');
    setSort(config?.sort || 'id,desc');
    setStatus('');
    setCategoria('');
    setInicio('');
    setFim('');
    setMensagem('');
  }, [tipo]);
  useEffect(() => {
    if (!permitido) return;
    const controller = new AbortController();
    setCarregando(true);
    setErro('');
    const timer = setTimeout(
      () =>
        api
          .get(config.url, {
            params: {
              page,
              size: 10,
              sort,
              termo,
              status: status || undefined,
              categoria: categoria || undefined,
              inicio: inicio ? inicio + 'T00:00:00' : undefined,
              fim: fim ? fim + 'T23:59:59' : undefined,
            },
            signal: controller.signal,
          })
          .then((r) => setResultado(r.data))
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
  }, [config, permitido, page, sort, termo, status, categoria, inicio, fim, versao]);
  useEffect(() => {
    const id = searchParams.get('imagens');
    if (tipo === 'leiloes' && permitido && id)
      api
        .get('/painel/leiloes/' + id)
        .then((r) => {
          setDetalhe({ ...r.data, aba: 'Imagens' });
          setSearchParams(
            (p) => {
              const n = new URLSearchParams(p);
              n.delete('imagens');
              return n;
            },
            { replace: true },
          );
        })
        .catch((e) => setMensagem(erroApi(e)));
  }, [tipo, permitido, searchParams, setSearchParams]);
  useEffect(() => {
    if (tipo === 'leiloes')
      publico
        .get('/categorias', { params: { size: 100 } })
        .then((r) => setCategorias(r.data.content))
        .catch((e) => setErro(erroApi(e)));
  }, [tipo]);
  if (tipo === 'perfis' && admin) return <Navigate to="/painel/pessoas" replace />;
  if (!config) return <Navigate to="/painel/leiloes" replace />;
  if (tipo === 'leiloes' && !permitido && usuario.perfis.includes('COMPRADOR'))
    return <Navigate to="/comprador" replace />;
  if (!permitido)
    return (
      <>
        <CabecalhoPublico />
        <main className="screen-message">
          <h1>Área restrita</h1>
          <p>Seu perfil não permite gerenciar estes registros.</p>
          <Link to="/conta">Minha conta</Link>
          <Link to="/">Explorar carros</Link>
        </main>
      </>
    );
  const campos = camposPainel(tipo, form, categorias, admin, novoLeilao, usuario, vendedores);
  async function salvar(dados) {
    setOcupado(true);
    setMensagem('');
    try {
      let payload = { ...dados };
      if (tipo === 'leiloes') {
        payload.categoria = { id: Number(dados.categoriaId) };
        payload.lanceMinimo = Number(dados.lanceMinimo);
        payload.valorIncremento = Number(dados.valorIncremento);
        delete payload.categoriaId;
        delete payload.vendedorId;
      }
      if (tipo === 'pessoas') payload.ativo = String(dados.ativo) !== 'false';
      if (dados.id) await api.put(config.url + '/' + dados.id, payload);
      else
        await api.post(config.url, payload, {
          params: {
            vendedorId: admin && novoLeilao && dados.vendedorId !== 'eu' ? dados.vendedorId : undefined,
          },
        });
      setForm(null);
      setMensagem(
        novoLeilao ? 'Leilão em análise. Use Abrir leilão a partir da data de início.' : 'Registro salvo.',
      );
      if (novoLeilao) {
        setPage(0);
        setStatus('');
        setTermo('');
        setCategoria('');
        setInicio('');
        setFim('');
        setSort('id,desc');
      }
      setVersao((v) => v + 1);
    } catch (e) {
      setMensagem(erroApi(e));
    } finally {
      setOcupado(false);
    }
  }
  async function excluir(item) {
    if (!confirm('Excluir ' + (item.titulo || item.nome || item.tipo) + '?')) return;
    setOcupado(true);
    try {
      await api.delete(config.url + '/' + item.id);
      setDetalhe(null);
      setMensagem('Registro excluído.');
      setPage(0);
      setVersao((v) => v + 1);
    } catch (e) {
      setMensagem(erroApi(e));
    } finally {
      setOcupado(false);
    }
  }
  function editar(item) {
    setDetalhe(null);
    setForm({ ...item, categoriaId: item.categoria?.id, ativo: String(item.ativo ?? true) });
  }

  return (
    <>
      <CabecalhoPublico />
      <main className="catalog-container">
        <NavegacaoPainel admin={admin} vendedor={vendedor} />
        <div className="catalog-heading">
          <div>
            <span className="eyebrow">Olá, {usuario.nome}</span>
            <h1>{admin && tipo === 'leiloes' ? 'Gerenciar leilões' : config.titulo}</h1>
          </div>
          {!form && !perfis && !detalhe && (
            <button
              className="btn btn-primary"
              onClick={() =>
                setForm(tipo === 'leiloes' ? { status: 'EM_ANALISE', vendedorId: 'eu' } : { ativo: 'true' })
              }
            >
              {tipo === 'leiloes' ? 'Novo leilão +' : 'Novo registro +'}
            </button>
          )}
        </div>
        {mensagem && (
          <p className="notice" role="status">
            {mensagem}
          </p>
        )}
        {form ? (
          <>
            {novoLeilao && (
              <p className="notice" role="status">
                {buscando
                  ? 'Carregando vendedores…'
                  : 'Salve o leilão, adicione fotos e use Abrir leilão para publicá-lo.'}
              </p>
            )}
            <Formulario
              key={form.id || 'novo'}
              titulo={form.id ? 'Editar registro' : 'Novo registro'}
              campos={campos}
              inicial={form}
              salvar={salvar}
              cancelar={() => setForm(null)}
              ocupado={ocupado || buscando}
            />
          </>
        ) : detalhe && tipo === 'leiloes' ? (
          <GestaoLeilao
            key={detalhe.id + '-' + detalhe.aba}
            item={detalhe}
            fechar={() => {
              setDetalhe(null);
              setVersao((v) => v + 1);
            }}
            acoes={acoes}
          />
        ) : perfis ? (
          <PerfisPessoa
            pessoa={perfis}
            fechar={() => {
              setPerfis(null);
              setVersao((v) => v + 1);
            }}
          />
        ) : detalhe ? (
          <section className="admin-form">
            <h2>{detalhe.titulo || detalhe.nome || detalhe.tipo}</h2>
            {Object.entries(detalhe)
              .filter(([k, v]) => typeof v !== 'object' && !['id'].includes(k))
              .map(([k, v]) => (
                <p key={k}>
                  <strong>{k}: </strong>
                  {String(v ?? '')}
                </p>
              ))}
            <div className="admin-actions">
              <button className="btn btn-primary" onClick={() => editar(detalhe)}>
                Editar
              </button>
              {tipo === 'pessoas' && (
                <button
                  className="btn btn-secondary"
                  onClick={() => {
                    setPerfis(detalhe);
                    setDetalhe(null);
                  }}
                >
                  Perfis
                </button>
              )}
              <button className="btn btn-secondary" onClick={() => setDetalhe(null)}>
                Voltar
              </button>
            </div>
          </section>
        ) : (
          <>
            <FiltrosPainel
              tipo={tipo}
              config={config}
              termo={termo}
              setTermo={setTermo}
              sort={sort}
              setSort={setSort}
              status={status}
              setStatus={setStatus}
              categoria={categoria}
              setCategoria={setCategoria}
              inicio={inicio}
              setInicio={setInicio}
              fim={fim}
              setFim={setFim}
              categorias={categorias}
              setPage={setPage}
            />
            <ListaPainel
              carregando={carregando}
              erro={erro}
              setVersao={setVersao}
              resultado={resultado}
              page={page}
              setPage={setPage}
              tipo={tipo}
              acoes={acoes}
              setDetalhe={setDetalhe}
              ocupado={ocupado}
              editar={editar}
              setPerfis={setPerfis}
              excluir={excluir}
            />
          </>
        )}
      </main>
    </>
  );
}
