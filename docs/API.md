# DebugBase — Contratos de API propostos

> **Status: proposta.** Nenhum destes endpoints existe ainda. Eles definem o que o frontend
> espera para que o backend da VPS seja implementado. Tipos em `src/types/chat.ts`;
> cliente em `src/services/api/http-service.ts`.

Base: `VITE_API_BASE_URL` (ex.: `https://debugbase.exemplo.com/api`). O controle de acesso é feito
pelo proxy reverso/infraestrutura; o frontend envia requisições com `credentials: "include"` e
não guarda tokens nem chaves.

## Tipos

```ts
Conversation { id: string; title: string; createdAt: string; updatedAt: string } // datas ISO 8601
Message { id; conversationId; role: "user" | "assistant"; content: string;
          status: "complete" | "streaming" | "error" | "stopped"; createdAt: string; error?: string }
```

| Ação | Método e caminho | Corpo | Resposta |
| --- | --- | --- | --- |
| Criar conversa | `POST /conversations` | `{ "title"?: string }` | `201 Conversation` |
| Listar histórico | `GET /conversations` | — | `200 Conversation[]` (mais recente primeiro) |
| Buscar mensagens | `GET /conversations/:id/messages` | — | `200 Message[]` (ordem cronológica) |
| Enviar mensagem + streaming | `POST /conversations/:id/messages` | `{ "content": string }` | `200 text/event-stream` |
| Interromper geração | `POST /conversations/:id/stop` | — | `204` |
| Excluir conversa | `DELETE /conversations/:id` | — | `204` |

## Streaming (SSE)

O servidor persiste a mensagem do usuário e responde com `Content-Type: text/event-stream`.
Cada evento é uma linha `data:` com JSON, separado por linha em branco:

```
data: {"type":"start","messageId":"msg_123"}

data: {"type":"delta","text":"Olá"}

data: {"type":"delta","text":", vamos depurar."}

data: {"type":"done"}
```

Em caso de falha durante a geração: `data: {"type":"error","message":"..."}`.
Se o cliente fechar a conexão (botão parar), o servidor deve interromper a geração e salvar a
mensagem com `status: "stopped"`. `POST /stop` existe como reforço explícito.

Erros fora do streaming: status HTTP ≥ 400 com corpo texto ou `{ "error": string }`.
Ao usar Nginx, desative o buffer para o SSE: `proxy_buffering off;`.
