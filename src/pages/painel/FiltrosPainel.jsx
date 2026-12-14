export default function FiltrosPainel({
  tipo,
  config,
  termo,
  setTermo,
  sort,
  setSort,
  status,
  setStatus,
  categoria,
  setCategoria,
  inicio,
  setInicio,
  fim,
  setFim,
  categorias,
  setPage,
}) {
  function filtro(setter, valor) {
    setter(valor);
    setPage(0);
  }
  return (
    <section className="admin-filters" aria-label="Filtros">
      <label>
        Buscar
        <input
          type="search"
          maxLength={120}
          placeholder={tipo === 'pessoas' ? 'Nome ou e-mail' : 'Buscar por nome ou título'}
          value={termo}
          onChange={(e) => filtro(setTermo, e.target.value)}
        />
      </label>
      <label>
        Ordenação
        <select value={sort} onChange={(e) => filtro(setSort, e.target.value)}>
          <option value={config.sort}>Padrão</option>
          <option value="id,asc">Mais antigos</option>
          <option value="id,desc">Mais recentes</option>
        </select>
      </label>
      {tipo === 'leiloes' && (
        <>
          <label>
            Status
            <select value={status} onChange={(e) => filtro(setStatus, e.target.value)}>
              <option value="">Todos</option>
              {['ABERTO', 'ENCERRADO', 'CANCELADO', 'EM_ANALISE'].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Categoria
            <select value={categoria} onChange={(e) => filtro(setCategoria, e.target.value)}>
              <option value="">Todas</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </select>
          </label>
          <label>
            A partir de
            <input type="date" value={inicio} onChange={(e) => filtro(setInicio, e.target.value)} />
          </label>
          <label>
            Até
            <input type="date" min={inicio} value={fim} onChange={(e) => filtro(setFim, e.target.value)} />
          </label>
        </>
      )}
    </section>
  );
}
