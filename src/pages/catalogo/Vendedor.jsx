import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../config/axiosConfig';
import publico, { erroApi, dataHora } from '../../services/publico';
import { obterToken } from '../../services/sessao';
import Formulario from '../painel/Formulario';
import { CabecalhoPublico, Paginador, Falha } from './Compartilhado';
import '../painel/Painel.css';
export function Avaliacoes({ vendedor, leilao }) {
  const [resultado, setResultado] = useState(null),
    [usuario, setUsuario] = useState(null),
    [page, setPage] = useState(0),
    [erro, setErro] = useState(''),
    [versao, setVersao] = useState(0),
    [form, setForm] = useState(null),
    [ocupado, setOcupado] = useState(false),
    [mensagem, setMensagem] = useState('');
  useEffect(() => {
    const c = new AbortController();
    setResultado(null);
    setErro('');
    publico
      .get(`/vendedores/${vendedor}/feedbacks`, { params: { page, size: 5 }, signal: c.signal })
      .then((r) => setResultado(r.data))
      .catch((e) => {
        if (!c.signal.aborted) setErro(erroApi(e));
      });
    return () => c.abort();
  }, [vendedor, page, versao]);
  useEffect(() => {
    if (obterToken())
      api
        .get('/conta', { ignorarSessaoExpirada: true })
        .then((r) => setUsuario(r.data))
        .catch(() => {});
  }, []);
  async function salvar(d) {
    setOcupado(true);
    setMensagem('');
    try {
      const payload = { leilaoId: d.leilaoId || leilao.id, nota: Number(d.nota), comentario: d.comentario };
      if (d.id) await api.put('/feedbacks/' + d.id, payload);
      else await api.post('/feedbacks', payload);
      setForm(null);
      setVersao((v) => v + 1);
      setMensagem('Avaliação salva.');
    } catch (e) {
      setMensagem(erroApi(e));
    } finally {
      setOcupado(false);
    }
  }
  async function excluir(id) {
    if (!confirm('Excluir esta avaliação?')) return;
    setOcupado(true);
    try {
      await api.delete('/feedbacks/' + id);
      setPage(0);
      setVersao((v) => v + 1);
      setMensagem('Avaliação removida.');
    } catch (e) {
      setMensagem(erroApi(e));
    } finally {
      setOcupado(false);
    }
  }
  return (
    <section className="detail-section">
      <h2>Avaliações {resultado ? 'de ' + resultado.vendedor : 'do vendedor'}</h2>
      {mensagem && (
        <p className="notice" role="status">
          {mensagem}
        </p>
      )}
      {erro ? (
        <Falha mensagem={erro} repetir={() => setVersao((v) => v + 1)} />
      ) : !resultado ? (
        <p role="status">Carregando avaliações…</p>
      ) : (
        <>
          <p>
            {resultado.media ? Number(resultado.media).toFixed(1) + ' / 5' : 'Ainda sem notas'} ·{' '}
            {resultado.avaliacoes.totalElements} avaliações
          </p>
          <ul className="admin-list">
            {resultado.avaliacoes.content.map((f) => (
              <li key={f.id}>
                <div>
                  <strong>
                    {f.autor} · {f.nota}/5
                  </strong>
                  <p>{f.comentario}</p>
                  <small>
                    {f.titulo} · {dataHora(f.dataHora)}
                  </small>
                </div>
                {usuario && (usuario.id === f.autorId || usuario.perfis.includes('ADMIN')) && (
                  <div className="admin-actions">
                    <button className="btn btn-secondary" onClick={() => setForm(f)}>
                      Editar
                    </button>
                    <button className="btn btn-danger" disabled={ocupado} onClick={() => excluir(f.id)}>
                      Excluir
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
          {resultado.avaliacoes.totalPages > 1 && (
            <Paginador pagina={page} total={resultado.avaliacoes.totalPages} alterar={setPage} />
          )}
        </>
      )}
      {leilao?.status === 'ENCERRADO' &&
        !form &&
        (usuario ? (
          <>
            <p className="text-muted">
              Participou deste leilão? Compartilhe sua experiência. É permitida uma avaliação por
              participante.
            </p>
            <button className="btn btn-secondary" onClick={() => setForm({ leilaoId: leilao.id, nota: 5 })}>
              Avaliar vendedor
            </button>
          </>
        ) : (
          <Link to="/login">Entre para avaliar sua participação</Link>
        ))}
      {form && (
        <Formulario
          key={form.id || 'novo'}
          titulo="Sua avaliação"
          inicial={form}
          campos={[
            {
              name: 'nota',
              label: 'Nota',
              required: true,
              options: [1, 2, 3, 4, 5].map((v) => ({ value: v, label: v + ' / 5' })),
            },
            {
              name: 'comentario',
              label: 'Comentário',
              type: 'textarea',
              required: true,
              maxLength: 255,
              wide: true,
            },
          ]}
          salvar={salvar}
          cancelar={() => setForm(null)}
          ocupado={ocupado}
        />
      )}
    </section>
  );
}
export default function Vendedor() {
  const { id } = useParams();
  return (
    <>
      <CabecalhoPublico />
      <main className="catalog-container">
        <Link to="/">← Explorar carros</Link>
        <Avaliacoes vendedor={id} />
      </main>
    </>
  );
}
