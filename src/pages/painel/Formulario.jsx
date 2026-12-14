import { useState } from 'react';
export function validar(campo, valor, dados) {
  if (campo.required && (valor === undefined || valor === null || String(valor).trim() === ''))
    return 'Preencha este campo.';
  if (!valor && !campo.required) return '';
  if (campo.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) return 'Informe um e-mail válido.';
  if (campo.maxLength && String(valor).length > campo.maxLength)
    return 'Use até ' + campo.maxLength + ' caracteres.';
  if (campo.type === 'number' && (Number(valor) < (campo.min ?? 0) || Number(valor) > (campo.max ?? 1e12)))
    return 'Valor fora do intervalo permitido.';
  if (
    campo.name === 'senha' &&
    (!/(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^a-zA-Z0-9]).{8,}/.test(valor) ||
      new TextEncoder().encode(valor).length > 72)
  )
    return 'Use 8 a 72 bytes, maiúscula, minúscula, número e símbolo.';
  if (campo.name === 'dataHoraFim' && dados.dataHoraInicio && valor <= dados.dataHoraInicio)
    return 'O término deve ser posterior ao início.';
  return '';
}
export default function Formulario({ titulo, campos, inicial = {}, salvar, cancelar, ocupado }) {
  const [dados, setDados] = useState(inicial),
    [tocados, setTocados] = useState({});
  const erros = Object.fromEntries(campos.map((c) => [c.name, validar(c, dados[c.name], dados)]));
  const invalido = Object.values(erros).some(Boolean);
  return (
    <form
      className="admin-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (!invalido) salvar(dados);
      }}
    >
      <h2>{titulo}</h2>
      <fieldset disabled={ocupado}>
        <div className="form-grid">
          {campos.map((c) => (
            <label key={c.name} className={c.wide ? 'wide' : ''} htmlFor={'campo-' + c.name}>
              {c.label}
              {c.required ? ' *' : ''}
              {c.options ? (
                <select
                  id={'campo-' + c.name}
                  value={dados[c.name] ?? ''}
                  required={c.required}
                  onChange={(e) => {
                    setDados({ ...dados, [c.name]: e.target.value });
                    setTocados({ ...tocados, [c.name]: true });
                  }}
                  aria-invalid={!!(tocados[c.name] && erros[c.name])}
                  aria-describedby={'erro-' + c.name}
                >
                  <option value="">Selecione</option>
                  {c.options.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              ) : c.type === 'textarea' ? (
                <textarea
                  id={'campo-' + c.name}
                  required={c.required}
                  maxLength={c.maxLength}
                  value={dados[c.name] ?? ''}
                  onChange={(e) => {
                    setDados({ ...dados, [c.name]: e.target.value });
                    setTocados({ ...tocados, [c.name]: true });
                  }}
                  aria-invalid={!!(tocados[c.name] && erros[c.name])}
                  aria-describedby={'erro-' + c.name}
                />
              ) : (
                <input
                  id={'campo-' + c.name}
                  type={c.type || 'text'}
                  required={c.required}
                  min={c.min}
                  max={c.max}
                  step={c.step}
                  maxLength={c.maxLength}
                  value={dados[c.name] ?? ''}
                  autoComplete={c.name === 'senha' ? 'new-password' : undefined}
                  onChange={(e) => {
                    setDados({ ...dados, [c.name]: e.target.value });
                    setTocados({ ...tocados, [c.name]: true });
                  }}
                  onBlur={() => setTocados({ ...tocados, [c.name]: true })}
                  aria-invalid={!!(tocados[c.name] && erros[c.name])}
                  aria-describedby={'erro-' + c.name}
                />
              )}
              <small id={'erro-' + c.name} className="field-error" aria-live="polite">
                {tocados[c.name] && erros[c.name]}
              </small>
            </label>
          ))}
        </div>
        <p className="text-muted">* Campos obrigatórios</p>
        <div className="admin-actions">
          <button className="btn btn-primary" disabled={invalido || ocupado}>
            {ocupado ? 'Salvando…' : 'Salvar'}
          </button>
          <button className="btn btn-secondary" type="button" onClick={cancelar}>
            Cancelar
          </button>
        </div>
      </fieldset>
    </form>
  );
}
