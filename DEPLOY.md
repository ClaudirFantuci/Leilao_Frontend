# Deploy no Render

1. Faça push do repositório para o GitHub e crie um Blueprint no Render usando `render.yaml`.
2. Informe `VITE_API_URL` como a URL pública do backend Spring Boot (por exemplo, `https://leilao-api-c2d1.onrender.com`). Essa variável é pública e é incorporada ao bundle durante o build.
3. No serviço da API, configure `APP_CORS_ALLOWED_ORIGINS` e `LEILAO_WEBSOCKET_ORIGINS` com a origem HTTPS deste site, sem barra final.
4. O arquivo configura o rewrite de rotas do React para `/index.html`.

Não coloque tokens, senhas do banco ou chave de API do Brevo em variáveis `VITE_*`; elas ficam visíveis para qualquer visitante do site.
