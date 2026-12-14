import { useEffect, useState } from 'react';
import api from '../../config/axiosConfig';
import { moeda, dataHora, erroApi } from '../../services/publico';
import { Falha, Paginador } from '../catalogo/Compartilhado';
import useLeilaoSocket from '../../hooks/useLeilaoSocket';
import Imagens from './Imagens';

function Resumo({ dados, acoes }) {
  const { leilao: l, maiorLance, lances } = dados;
  const encerrado = l.status === 'ENCERRADO';
  return (
    <section className="admin-form">
      <div className="gestao-valores">
        <div>
          <small>Lance inicial</small>
          <strong>{moeda(l.lanceMinimo)}</strong>
        </div>
        <div>
          <small>{encerrado ? 'Lance vencedor' : 'Maior lance'}</small>
          <strong>{maiorLance ? moeda(maiorLance.valorLance) : 'Sem lances'}</strong>
        </div>
        <div>
          <small>Incremento</small>
          <strong>{moeda(l.valorIncremento)}</strong>
        </div>
      </div>
      {encerrado && maiorLance && (
        <p className="notice">
          Vencedor: {maiorLance.participante} · Lance #{maiorLance.id}
        </p>
      )}
      <p>
        {l.categoria.nome} · {l.publicador.nome} · {l.status.replace('_', ' ')} · {lances.totalElements}{' '}
        lance(s)
      </p>
      <p>
        {dataHora(l.dataHoraInicio)} até {dataHora(l.dataHoraFim)}
      </p>
      <p>{l.descricao}</p>
      {l.descricaoDetalhada && <p>{l.descricaoDetalhada}</p>}
      {l.observacao && <p>Observação: {l.observacao}</p>}
      {acoes(l, false)}
    </section>
  );
}

function Historico({ dados, alterar }) {
  const { lances, maiorLance, leilao } = dados;
  return (
    <section className="admin-form">
      <h3>Histórico de lances</h3>
      {!lances.totalElements ? (
        <p>Nenhum lance recebido.</p>
      ) : (
        <>
          <ul className="bid-list">
            {lances.content.map((lance) => (
              <li key={lance.id}>
                <div>
                  <strong>
                    {lance.participante} · #{lance.id}
                  </strong>
                  <div className="text-muted">{dataHora(lance.dataHora)}</div>
                </div>
                <div>
                  {lance.id === maiorLance?.id && leilao.status !== 'CANCELADO' && (
                    <span className="status-chip">
                      {leilao.status === 'ENCERRADO' ? 'Vencedor' : 'Maior lance'}
                    </span>
                  )}{' '}
                  <strong>{moeda(lance.valorLance)}</strong>
                </div>
              </li>
            ))}
          </ul>
          <Paginador pagina={lances.number} total={lances.totalPages} alterar={alterar} />
        </>
      )}
    </section>
  );
}

function Pagamento({ dados }) {
  const { leilao, maiorLance, pagamento } = dados;
  return (
    <section className="admin-form">
      <h3>Pagamento do leilão</h3>
      {pagamento ? (
        <>
          <p className="status-chip">{pagamento.status}</p>
          <p>
            Valor registrado: <strong>{moeda(pagamento.valor)}</strong>
          </p>
          <p>{dataHora(pagamento.dataHora)}</p>
        </>
      ) : (
        <p>
          {leilao.status === 'CANCELADO'
            ? 'Leilão cancelado.'
            : leilao.status !== 'ENCERRADO'
              ? 'Acompanhe o pagamento após o encerramento.'
              : !maiorLance
                ? 'O leilão terminou sem lances.'
                : 'Nenhum pagamento registrado para o lance vencedor de ' +
                  moeda(maiorLance.valorLance) +
                  '.'}
        </p>
      )}
    </section>
  );
}

export default function GestaoLeilao({ item, fechar, acoes }) {
  const [aba, setAba] = useState(item.aba || 'Resumo');
  const [pagina, setPagina] = useState(0);
  const [versao, setVersao] = useState(0);
  const [dados, setDados] = useState(null);
  const [erro, setErro] = useState('');
  const atualizar = () => setVersao((v) => v + 1);
  useLeilaoSocket(
    item.status === 'ABERTO' && dados?.leilao.status !== 'ENCERRADO' ? item.id : null,
    atualizar,
  );
  useEffect(() => {
    const controller = new AbortController();
    setErro('');
    api
      .get('/painel/leiloes/' + item.id + '/gestao', {
        params: { page: pagina, size: 10 },
        signal: controller.signal,
      })
      .then((r) => {
        if (!controller.signal.aborted) setDados(r.data);
      })
      .catch((e) => {
        if (!controller.signal.aborted) setErro(erroApi(e));
      });
    return () => controller.abort();
  }, [item.id, pagina, versao]);
  return (
    <section className="gestao-leilao">
      <div className="admin-actions">
        <button className="btn btn-secondary" onClick={fechar}>
          ← Voltar aos leilões
        </button>
        {aba !== 'Imagens' && (
          <button className="btn btn-quiet" onClick={atualizar}>
            Atualizar
          </button>
        )}
      </div>
      <h2>{item.titulo}</h2>
      <nav className="admin-nav" aria-label="Gestão do leilão">
        {['Resumo', 'Imagens', 'Lances', 'Pagamentos'].map((nome) => (
          <button
            key={nome}
            className={'btn ' + (aba === nome ? 'btn-primary' : 'btn-quiet')}
            aria-pressed={aba === nome}
            onClick={() => {
              setAba(nome);
              if (nome !== 'Imagens') atualizar();
            }}
          >
            {nome}
            {nome === 'Lances' && dados ? ' (' + dados.lances.totalElements + ')' : ''}
          </button>
        ))}
      </nav>
      {aba === 'Imagens' ? (
        <Imagens leilao={item} fechar={fechar} />
      ) : erro ? (
        <Falha mensagem={erro} repetir={atualizar} />
      ) : !dados ? (
        <p role="status">Carregando leilão…</p>
      ) : aba === 'Resumo' ? (
        <Resumo dados={dados} acoes={acoes} />
      ) : aba === 'Lances' ? (
        <Historico
          dados={dados}
          alterar={(p) => {
            setDados(null);
            setPagina(p);
          }}
        />
      ) : (
        <Pagamento dados={dados} />
      )}
    </section>
  );
}
