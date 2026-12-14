const texto = (name, label, required = true, maxLength = 255) => ({ name, label, required, maxLength });
const opcoes = (valores) => valores.map((v) => ({ value: v, label: v }));
export default function camposPainel(tipo, form, categorias, admin, novoLeilao, usuario, vendedores) {
  return tipo === 'categorias'
    ? [texto('nome', 'Nome'), { ...texto('observacao', 'Observação', false), type: 'textarea', wide: true }]
    : tipo === 'perfis'
      ? [{ name: 'tipo', label: 'Tipo', required: true, options: opcoes(['ADMIN', 'VENDEDOR', 'COMPRADOR']) }]
      : tipo === 'pessoas'
        ? [
            texto('nome', 'Nome', true, 120),
            { ...texto('email', 'E-mail', true, 254), type: 'email' },
            ...(!form?.id
              ? [{ name: 'senha', label: 'Senha inicial', required: true, type: 'password', maxLength: 72 }]
              : []),
            {
              name: 'ativo',
              label: 'Situação',
              options: [
                { value: 'true', label: 'Ativo' },
                { value: 'false', label: 'Inativo' },
              ],
            },
          ]
        : [
            ...(admin && novoLeilao
              ? [
                  {
                    name: 'vendedorId',
                    label: 'Vendedor',
                    wide: true,
                    required: true,
                    options: [
                      { value: 'eu', label: 'Publicar em meu nome · ' + usuario.nome },
                      ...vendedores.map((v) => ({ value: v.id, label: v.nome + ' · #' + v.id })),
                    ],
                  },
                ]
              : []),
            texto('titulo', 'Título'),
            {
              name: 'categoriaId',
              label: 'Categoria',
              required: true,
              options: categorias.map((c) => ({ value: c.id, label: c.nome })),
            },
            { ...texto('descricao', 'Descrição curta'), type: 'textarea', wide: true },
            { ...texto('descricaoDetalhada', 'Descrição completa', false), type: 'textarea', wide: true },
            { name: 'dataHoraInicio', label: 'Início', required: true, type: 'datetime-local' },
            { name: 'dataHoraFim', label: 'Término', required: true, type: 'datetime-local' },
            {
              name: 'lanceMinimo',
              label: 'Lance mínimo (R$)',
              type: 'number',
              required: true,
              min: 0.01,
              max: 999999999999.99,
              step: '.01',
            },
            {
              name: 'valorIncremento',
              label: 'Incremento (R$)',
              type: 'number',
              required: true,
              min: 0.01,
              max: 999999999999.99,
              step: '.01',
            },
            texto('observacao', 'Observação', false),
          ];
}
