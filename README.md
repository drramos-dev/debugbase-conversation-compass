# DebugBase

Frontend de um assistente de depuração com IA. Somente frontend: o backend roda separadamente
em uma VPS e é integrado via HTTP + SSE (contratos em [`docs/API.md`](docs/API.md)).

## Stack
React 19, TypeScript, TanStack Start/Router, Tailwind CSS v4, react-markdown + highlight.js.

## Estrutura
```
src/types/chat.ts              contratos TypeScript
src/services/api/              config, modo demo (local) e cliente HTTP/SSE
src/state/chat-context.tsx     estado das conversas
src/hooks/                     auto-rolagem, copiar
src/components/chat/           interface (sidebar, mensagens, campo de envio, markdown)
```

## Instalação
```sh
npm install        # ou bun install
cp .env.example .env
npm run dev        # http://localhost:8080
```

## Variáveis de ambiente
| Variável | Descrição |
| --- | --- |
| `VITE_API_BASE_URL` | Caminho base público da API. Vazio = **modo demonstrativo** (respostas fixas locais, sem IA). Nunca coloque segredos aqui. |

## Build e hospedagem na VPS
```sh
NITRO_PRESET=node-server npm run build
node .output/server/index.mjs        # PORT=3000 por padrão
```
Coloque Nginx/Caddy na frente como proxy reverso, com HTTPS e **controle de acesso** (ex.: Basic
Auth, mTLS, VPN ou SSO no proxy). O frontend não implementa autenticação. Um endereço
desconhecido não é proteção suficiente.

Exemplo Nginx:
```nginx
location /api/ { proxy_pass http://127.0.0.1:8000/; proxy_buffering off; }
location /     { proxy_pass http://127.0.0.1:3000; }
```

## Modo demonstrativo
Sem `VITE_API_BASE_URL`, as conversas ficam no `localStorage` do navegador e as respostas são um
texto fixo claramente identificado como demonstração. Para usar o backend real basta definir a
variável — a troca acontece em `src/services/api/index.ts`.
