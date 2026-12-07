import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import BaseService from '../../services/BaseService';
import FormLote from './FormLote';
import './Leiloes.css';

const leiloes = new BaseService('/leilao');
const categorias = new BaseService('/categoria');
const lances = new BaseService('/lance');
const moeda = valor => Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const data = valor => valor ? new Date(valor).toLocaleString('pt-BR') : '—';
const mensagemErro = erro => erro.response?.data?.detalhes?.join(' • ') || erro.response?.data?.mensagem || 'Falha ao acessar o servidor.';

export default function Leiloes({ categoria = false }) {
    const navigate = useNavigate();
    const usuarioId = useOutletContext();
    const servico = categoria ? categorias : leiloes;
    const [lista, setLista] = useState([]);
    const [opcoes, setOpcoes] = useState([]);
    const [termo, setTermo] = useState('');
    const [limite, setLimite] = useState(8);
    const [form, setForm] = useState(null);
    const [detalhe, setDetalhe] = useState(null);
    const [ofertas, setOfertas] = useState([]);
    const [mensagem, setMensagem] = useState('');
    const [carregando, setCarregando] = useState(true);
    const [ocupado, setOcupado] = useState(false);

    const carregar = useCallback(async () => {
        setCarregando(true);
        try {
            const { data: registros } = await servico.buscar();
            setLista(registros);
            if (!categoria) setOpcoes((await categorias.buscar()).data);
        } catch (erro) { setMensagem(mensagemErro(erro)); }
        finally { setCarregando(false); }
    }, [servico, categoria]);
    useEffect(() => { carregar(); }, [carregar]);

    async function executar(acao) {
        setOcupado(true);
        setMensagem('');
        try { await acao(); }
        catch (erro) { setMensagem(mensagemErro(erro)); }
        finally { setOcupado(false); }
    }

    function salvar(dados) {
        return executar(async () => {
            if (dados.id) await servico.alterar(dados);
            else await servico.inserir(dados);
            setForm(null);
            setMensagem('Registro salvo.');
            await carregar();
        });
    }

    function remover(item) {
        if (!window.confirm('Excluir ' + (item.nome || item.titulo) + '?')) return;
        executar(async () => {
            await servico.excluir(item.id);
            setMensagem('Registro excluído.');
            await carregar();
        });
    }

    async function abrirDetalhe(id) {
        const registro = (await servico.buscarPorId(id)).data;
        if (!categoria) setOfertas((await lances.api.get('/lance', { params: { leilao: id } })).data);
        setDetalhe(registro);
    }

    function ofertar(event) {
        event.preventDefault();
        const valor = Number(new FormData(event.currentTarget).get('valor'));
        executar(async () => {
            await lances.inserir({ leilao: { id: detalhe.id }, valorLance: valor });
            await abrirDetalhe(detalhe.id);
            setMensagem('Lance registrado.');
        });
    }

    const filtrados = lista.filter(item => (item.nome || item.titulo || '').toLocaleLowerCase().includes(termo.trim().toLocaleLowerCase()));
    const maior = ofertas.reduce((max, lance) => Math.max(max, lance.valorLance), 0);
    const minimo = detalhe && !categoria ? (maior ? maior + detalhe.valorIncremento : detalhe.lanceMinimo) : 0;

    return <main className="painel">
        <nav><strong>Leilão de carros</strong><Link to="/leiloes">Carros</Link><Link to="/categorias">Categorias</Link><Link to="/senha">Alterar senha</Link>
            <button onClick={() => { localStorage.removeItem('token'); navigate('/login', { replace: true }); }}>Sair</button></nav>
        {mensagem && <p role="status">{mensagem}</p>}
        {form ? <FormLote registro={form} categorias={opcoes} categoria={categoria} salvar={salvar} cancelar={() => setForm(null)} ocupado={ocupado} /> :
        detalhe ? <section>
            <h1>{detalhe.nome || detalhe.titulo}</h1>
            {!categoria && <>
                <p>{detalhe.descricao}</p><p>{detalhe.descricaoDetalhada}</p>
                <p>{detalhe.categoria?.nome} · {detalhe.status} · Publicado por {detalhe.publicador?.nome}</p>
                <p>Abertura em {data(detalhe.dataHoraInicio)}. Encerramento em {data(detalhe.dataHoraFim)}.</p>
                <p>Lance inicial {moeda(detalhe.lanceMinimo)} · Incremento {moeda(detalhe.valorIncremento)}</p>
                <h2>Lances</h2>
                {ofertas.length ? <ul>{ofertas.map(l => <li key={l.id}>{moeda(l.valorLance)} · {data(l.dataHora)}</li>)}</ul> : <p>Nenhum lance registrado.</p>}
                {detalhe.publicador?.id !== usuarioId && detalhe.status === 'ABERTO' && new Date(detalhe.dataHoraInicio) <= new Date() && new Date() < new Date(detalhe.dataHoraFim) &&
                    <form onSubmit={ofertar}><label>Seu lance (R$) <input name="valor" type="number" min={minimo.toFixed(2)} step=".01" required placeholder={minimo.toFixed(2)} /></label> <button disabled={ocupado}>Dar lance</button></form>}
            </>}
            {categoria && <p>Criada por {detalhe.criador?.nome || '—'}</p>}
            <p>{detalhe.observacao}</p><button disabled={ocupado} onClick={() => setDetalhe(null)}>Voltar</button>
        </section> : <>
            <h1>{categoria ? 'Categorias de carros' : 'Carros em leilão'}</h1>
            <div className="acoes"><input aria-label="Buscar" placeholder={categoria ? 'Buscar categoria' : 'Buscar carro'} value={termo} onChange={e => { setTermo(e.target.value); setLimite(8); }} />
                <button disabled={carregando || ocupado} onClick={() => setForm({})}>{categoria ? 'Nova categoria' : 'Anunciar carro'}</button></div>
            {!categoria && !carregando && !opcoes.length && <p><Link to="/categorias">Cadastre uma categoria</Link> para anunciar o primeiro carro.</p>}
            {carregando ? <p>Carregando…</p> : filtrados.length ? <ul>{filtrados.slice(0, limite).map(item => <li key={item.id}>
                <strong>{item.nome || item.titulo}</strong> {!categoria && <span>{item.status} · {moeda(item.lanceMinimo)}</span>}
                <div><button disabled={ocupado} onClick={() => executar(() => abrirDetalhe(item.id))}>Detalhes</button>
                    {(item.criador || item.publicador)?.id === usuarioId && <>
                        <button disabled={ocupado} onClick={() => setForm(item)}>Editar</button>
                        <button disabled={ocupado} onClick={() => remover(item)}>Excluir</button>
                    </>}</div>
            </li>)}</ul> : <p>Nenhum registro encontrado.</p>}
            {limite < filtrados.length && <button onClick={() => setLimite(limite + 8)}>Carregar mais</button>}
        </>}
    </main>;
}
