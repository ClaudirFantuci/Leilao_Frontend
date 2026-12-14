import { Link } from 'react-router-dom';
import { dataHora, moeda } from '../../services/publico';

export function situacao(item) {
  if (item.status === 'ABERTO' && Date.parse(item.dataHoraFim) <= Date.now()) return 'ENCERRADO';
  return item.status;
}

export function ResumoLeilao({ item }) {
  const status = situacao(item);
  const nomes = {
    EM_ANALISE: 'Em análise',
    ABERTO: 'Aberto',
    CANCELADO: 'Cancelado',
    ENCERRADO: 'Encerrado',
  };
  return (
    <div className="resumo-gestao">
      <span className="status-chip" data-status={status}>
        {nomes[status]}
      </span>
      <h3>{item.titulo}</h3>
      <p>
        {item.publicador?.nome} · Mínimo {moeda(item.lanceMinimo)}
      </p>
      <p className="text-muted">
        Início {dataHora(item.dataHoraInicio)} · Término {dataHora(item.dataHoraFim)}
      </p>
    </div>
  );
}

export default function AcoesLeilao({ item, ocupado, mudar, editar, imagens, excluir, detalhes }) {
  const status = situacao(item);
  const analise = status === 'EM_ANALISE';
  const aberto = status === 'ABERTO';
  const encerrado = status === 'ENCERRADO';
  return (
    <div className="acoes-leilao" aria-label={'Ações de ' + item.titulo} role="group">
      {analise && (
        <button className="btn btn-primary" disabled={ocupado} onClick={() => mudar(item, 'abrir')}>
          Abrir leilão
        </button>
      )}
      {aberto && (
        <button className="btn btn-primary" disabled={ocupado} onClick={() => mudar(item, 'encerrar')}>
          Encerrar leilão
        </button>
      )}
      {encerrado && (
        <Link className="btn btn-primary" to={'/leiloes/' + item.id}>
          Ver resultado
        </Link>
      )}
      {(analise || aberto) && (
        <button className="btn btn-danger" disabled={ocupado} onClick={() => mudar(item, 'cancelar')}>
          Cancelar leilão
        </button>
      )}
      {detalhes && (
        <button className="btn btn-secondary" onClick={() => detalhes(item)}>
          Gerenciar
        </button>
      )}
      {detalhes && (
        <button className="btn btn-secondary" onClick={() => detalhes({ ...item, aba: 'Lances' })}>
          Lances
        </button>
      )}
      {(analise || aberto) && (
        <>
          <button className="btn btn-secondary" disabled={ocupado} onClick={() => imagens(item)}>
            Imagens
          </button>
          <button className="btn btn-secondary" disabled={ocupado} onClick={() => editar(item)}>
            Editar
          </button>
        </>
      )}
      {analise && (
        <button className="btn btn-quiet" disabled={ocupado} onClick={() => excluir(item)}>
          Excluir
        </button>
      )}
    </div>
  );
}
