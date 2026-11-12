import type { ChatService, Conversation, Message, StreamEvent } from "@/types/chat";

/**
 * Cliente HTTP para o backend da VPS. Os caminhos seguem os contratos PROPOSTOS em docs/API.md;
 * ainda não existem e devem ser implementados no servidor.
 * A autenticação é feita pela infraestrutura (proxy reverso); cookies são enviados com credentials.
 */
export function createHttpService(base: string): ChatService {
  async function json<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(base + path, {
      credentials: "include",
      ...init,
      headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    });
    if (!res.ok) throw new Error(`Erro ${res.status}: ${await res.text().catch(() => res.statusText)}`);
    return (res.status === 204 ? undefined : await res.json()) as T;
  }

  return {
    mode: "http",
    createConversation: (title) =>
      json<Conversation>("/conversations", { method: "POST", body: JSON.stringify({ title }) }),
    listConversations: () => json<Conversation[]>("/conversations"),
    getMessages: (id) => json<Message[]>(`/conversations/${encodeURIComponent(id)}/messages`),
    async sendMessage({ conversationId, content }, onEvent: (e: StreamEvent) => void, signal) {
      const res = await fetch(`${base}/conversations/${encodeURIComponent(conversationId)}/messages`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
        body: JSON.stringify({ content }),
        signal,
      });
      if (!res.ok || !res.body) throw new Error(`Erro ${res.status} ao enviar mensagem`);
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buf = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += value;
        let i: number;
        while ((i = buf.indexOf("\n\n")) >= 0) {
          const frame = buf.slice(0, i);
          buf = buf.slice(i + 2);
          const data = frame.split("\n").filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trimStart()).join("\n");
          if (data) onEvent(JSON.parse(data) as StreamEvent);
        }
      }
    },
    stopGeneration: (id) => json<void>(`/conversations/${encodeURIComponent(id)}/stop`, { method: "POST" }),
    deleteConversation: (id) => json<void>(`/conversations/${encodeURIComponent(id)}`, { method: "DELETE" }),
  };
}
