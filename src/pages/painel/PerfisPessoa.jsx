import { useState, useEffect } from 'react';
import api from '../../config/axiosConfig';
import { erroApi } from '../../services/publico';
export default function PerfisPessoa({ pessoa, fechar }) {
  const [dados, setDados] = useState(pessoa),
    [perfis, setPerfis] = useState([]),
    [escolha, setEscolha] = useState(''),
    [erro, setErro] = useState(''),
    [ocupado, setOcupado] = useState(false);
  useEffect(() => {
    api
      .get('/perfis')
      .then((r) => setPerfis(r.data.content))
      .catch((e) => setErro(erroApi(e)));
  }, []);
  async function mudar(id, remover) {
    if (remover && !confirm('Remover este perfil?')) return;
    setOcupado(true);
    setErro('');
    try {
      const url = `/pessoas/${pessoa.id}/perfis/${id}`;
      setDados((await (remover ? api.delete(url) : api.post(url))).data);
      setEscolha('');
    } catch (e) {
      setErro(erroApi(e));
    } finally {
      setOcupado(false);
    }
  }
  return (
    <section className="admin-form">
      <h2>{pessoa.nome}</h2>
      <nav aria-label="Dados da pessoa" className="admin-actions">
        <button className="btn btn-secondary" onClick={fechar}>
          Dados
        </button>
        <span className="btn btn-primary" aria-current="page">
          Perfis
        </span>
      </nav>
      <p>{pessoa.email}</p>
      {erro && (
        <p className="notice notice-error" role="alert">
          {erro}
        </p>
      )}
      <ul className="role-list">
        {dados.perfis.map((tipo) => (
          <li key={tipo}>
            {tipo}
            <button
              className="btn btn-danger"
              disabled={ocupado}
              onClick={() => mudar(perfis.find((p) => p.tipo === tipo)?.id, true)}
            >
              Remover
            </button>
          </li>
        ))}
      </ul>
      {!dados.perfis.length && <p>Nenhum perfil atribuído.</p>}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          mudar(escolha, false);
        }}
      >
        <label>
          Adicionar perfil
          <select value={escolha} onChange={(e) => setEscolha(e.target.value)} required>
            <option value="">Selecione</option>
            {perfis
              .filter((p) => !dados.perfis.includes(p.tipo))
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.tipo}
                </option>
              ))}
          </select>
        </label>
        <button className="btn btn-primary" disabled={ocupado || !escolha}>
          Adicionar
        </button>
      </form>
    </section>
  );
}
