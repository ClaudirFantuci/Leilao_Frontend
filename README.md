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

## Páginas e demonstração

- `/`: vitrine pública, busca, categoria, ordenação e paginação; abas de leilões em andamento e encerrados.
- `/leiloes/:id`: detalhes públicos, galeria, valores, últimos lances e avaliações do vendedor.
- `/vendedores/:id`: avaliações públicas.
- `/painel/leiloes`: anúncios do vendedor ou todos os anúncios para ADMIN.
- `/painel/categorias`, `/painel/pessoas`, `/painel/perfis`: administração exclusiva de ADMIN.
- `/conta`: edição dos próprios dados, troca de senha e saída.

O backend deve estar em execução. Configure `VITE_API_URL` se necessário (padrão `http://127.0.0.1:8080`). A vitrine usa um cliente HTTP sem token. O painel usa o interceptor autenticado e verifica os perfis retornados pela API. A autorização efetiva também é aplicada no servidor.

Com o backend no perfil local `demo`, entre com `admin@leilao.local`, `vendedor@leilao.local` ou `comprador@leilao.local`. Senha das três contas: `Carros#2026`. Os anúncios são fictícios e podem receber fotos pela opção **Imagens** do painel.
## Imagens e lances ao vivo

No painel, abra **Leilões → Imagens** para enviar PNG/JPEG (até 5 MB) ou colar uma URL pública HTTPS terminada em `.png`, `.jpg`, `.jpeg` ou `.webp`. A primeira foto cadastrada é a capa. A API valida o endereço e o navegador exibe o arquivo; o servidor não baixa o endereço fornecido.

Na página pública do leilão, entre com uma conta COMPRADOR para ver o campo de lance. O login retorna ao mesmo anúncio. O valor mínimo é atualizado em tempo real por WebSocket quando um lance é confirmado; se a conexão cair, o sistema tenta reconectar e a página permite atualizar os dados manualmente. O canal WebSocket é público e somente de leitura; os lances continuam autenticados e validados pela API.
