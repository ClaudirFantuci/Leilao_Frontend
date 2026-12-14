import { Paginador, Falha } from '../catalogo/Compartilhado';
import { ResumoLeilao } from './AcoesLeilao';
export default function ListaPainel({
  carregando,
  erro,
  setVersao,
  resultado,
  page,
  setPage,
  tipo,
  acoes,
  setDetalhe,
  ocupado,
  editar,
  setPerfis,
  excluir,
}) {
  return (
    <div aria-live="polite" aria-busy={carregando}>
      {carregando ? (
        <p className="notice" role="status">
          Carregando registros…
        </p>
      ) : erro ? (
        <Falha mensagem={erro} repetir={() => setVersao((v) => v + 1)} />
      ) : !resultado?.content.length ? (
        <section className="catalog-empty">
          <h2>Nenhum registro encontrado</h2>
          <p>Altere os filtros ou adicione o primeiro registro.</p>
        </section>
      ) : (
        <>
          <ul className="admin-list">
            {resultado.content.map((item) =>
              tipo === 'leiloes' ? (
                <li key={item.id} className="linha-leilao">
                  <ResumoLeilao item={item} />
                  {acoes(item, true)}
                </li>
              ) : (
                <li key={item.id}>
                  <div>
                    <h3>{item.titulo || item.nome || item.tipo}</h3>
                    <p className="text-muted">{item.email || item.observacao || 'Perfil de acesso'}</p>
                  </div>
                  <div className="admin-actions">
                    <button className="btn btn-secondary" onClick={() => setDetalhe(item)}>
                      Detalhes
                    </button>
                    <button className="btn btn-secondary" disabled={ocupado} onClick={() => editar(item)}>
                      Editar
                    </button>
                    {tipo === 'pessoas' && (
                      <button className="btn btn-secondary" onClick={() => setPerfis(item)}>
                        Perfis
                      </button>
                    )}
                    <button className="btn btn-danger" disabled={ocupado} onClick={() => excluir(item)}>
                      Excluir
                    </button>
                  </div>
                </li>
              ),
            )}
          </ul>
          <Paginador pagina={page} total={resultado.totalPages} alterar={setPage} />
        </>
      )}
    </div>
  );
}
