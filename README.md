# Leilão de carros · Frontend

Aplicação React com Vite, React Router e Axios. Inclui cadastro, login, recuperação e alteração de senha, gestão de categorias e anúncios de veículos e envio de lances.

## Executar

Com a API em execução na porta 8080, rode na raiz deste repositório:

```sh
npm ci
npm run dev
```

Abra `http://localhost:5173`. Para outro endereço de API, defina `VITE_API_URL` em `.env.local` e reinicie o Vite.

## Usar

1. Crie uma conta e entre.
2. Em **Categorias**, cadastre um tipo de carro, como sedã ou picape.
3. Em **Carros**, use **Anunciar carro**. Informe as características do veículo, o período e os valores.
4. Entre com outra conta, abra os detalhes do carro e registre um lance durante o período do leilão.

As duas listagens permitem buscar, carregar mais registros e consultar detalhes. O responsável pelo registro pode editar e excluir conforme as regras da API.
