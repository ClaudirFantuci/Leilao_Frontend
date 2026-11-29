export default function FormLote({ registro, categorias, categoria, salvar, cancelar, ocupado }) {
    async function enviar(event) {
        event.preventDefault();
        const dados = Object.fromEntries(new FormData(event.currentTarget));
        if (!categoria) {
            dados.categoria = { id: Number(dados.categoria) };
            dados.lanceMinimo = Number(dados.lanceMinimo);
            dados.valorIncremento = Number(dados.valorIncremento);
        }
        await salvar({ ...dados, id: registro.id });
    }

    return <form className="form-lote" onSubmit={enviar}>
        <h2>{registro.id ? 'Editar' : 'Cadastrar'} {categoria ? 'categoria' : 'carro'}</h2>
        {categoria ? <label>Categoria<input name="nome" placeholder="Ex. Picape" required defaultValue={registro.nome} /></label> : <>
            <label>Marca, modelo e ano<input name="titulo" placeholder="Ex. Honda Civic EX 2020" required defaultValue={registro.titulo} /></label>
            <label>Descrição<input name="descricao" placeholder="Versão, câmbio e quilometragem" required defaultValue={registro.descricao} /></label>
            <label>Condição do carro<textarea name="descricaoDetalhada" defaultValue={registro.descricaoDetalhada} /></label>
            <label>Categoria<select name="categoria" defaultValue={registro.categoria?.id || ''} required>
                <option value="">Selecione</option>{categorias.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </select></label>
            <label>Abertura<input type="datetime-local" name="dataHoraInicio" required defaultValue={registro.dataHoraInicio?.slice(0,16)} /></label>
            <label>Encerramento<input type="datetime-local" name="dataHoraFim" required defaultValue={registro.dataHoraFim?.slice(0,16)} /></label>
            <label>Lance inicial (R$)<input name="lanceMinimo" type="number" min=".01" step=".01" required defaultValue={registro.lanceMinimo} /></label>
            <label>Incremento mínimo (R$)<input name="valorIncremento" type="number" min=".01" step=".01" required defaultValue={registro.valorIncremento} /></label>
            <label>Situação<select name="status" defaultValue={registro.status || 'ABERTO'}>
                <option value="ABERTO">Aberto</option><option value="EM_ANALISE">Em análise</option>
                <option value="ENCERRADO">Encerrado</option><option value="CANCELADO">Cancelado</option>
            </select></label>
        </>}
        <label>Observação<textarea name="observacao" defaultValue={registro.observacao} /></label>
        <div><button disabled={ocupado}>Salvar</button> <button type="button" onClick={cancelar} disabled={ocupado}>Cancelar</button></div>
    </form>;
}
