import type { ChatService, Conversation, Message, StreamEvent } from "@/types/chat";

const KEY = "debugbase.demo.v1";
type Store = { conversations: Conversation[]; messages: Record<string, Message[]> };

const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2));
const now = () => new Date().toISOString();

function load(): Store {
  if (typeof window === "undefined") return { conversations: [], messages: {} };
  try {
    return JSON.parse(localStorage.getItem(KEY) || "") as Store;
  } catch {
    return { conversations: [], messages: {} };
  }
}
function save(s: Store) {
  localStorage.setItem(KEY, JSON.stringify(s));
}

function demoReply(prompt: string): string {
  const excerpt = prompt.length > 160 ? prompt.slice(0, 160) + "…" : prompt;
  return `> **Modo demonstrativo** — esta resposta é um texto fixo gerado localmente no navegador. Nenhuma IA foi consultada.

Sua mensagem foi recebida:

> ${excerpt.replace(/\n/g, " ")}

Quando o backend da VPS estiver configurado (\`VITE_API_BASE_URL\`), as respostas reais serão transmitidas aqui em tempo real.

Exemplo de bloco de código renderizado:

\`\`\`ts
async function debug(issue: string) {
  const trace = await collect(issue);
  return trace.filter((frame) => frame.app);
}
\`\`\`

| Recurso | Estado |
| --- | --- |
| Markdown | ativo |
| Streaming | simulado |
`;
}

export function createDemoService(): ChatService {
  return {
    mode: "demo",
    async createConversation(title = "Nova conversa") {
      const s = load();
      const c: Conversation = { id: uid(), title, createdAt: now(), updatedAt: now() };
      s.conversations.unshift(c);
      s.messages[c.id] = [];
      save(s);
      return c;
    },
    async listConversations() {
      return load().conversations.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    },
    async getMessages(id) {
      return load().messages[id] ?? [];
    },
    async sendMessage({ conversationId, content }, onEvent: (e: StreamEvent) => void, signal) {
      const s = load();
      const conv = s.conversations.find((c) => c.id === conversationId);
      const list = (s.messages[conversationId] ??= []);
      list.push({ id: uid(), conversationId, role: "user", content, status: "complete", createdAt: now() });
      if (conv) {
        if (list.length === 1) conv.title = content.slice(0, 48);
        conv.updatedAt = now();
      }
      save(s);

      const messageId = uid();
      onEvent({ type: "start", messageId });
      const full = demoReply(content);
      const tokens = full.match(/\s*\S+/g) ?? [];
      let out = "";
      let stopped = false;
      for (const t of tokens) {
        if (signal.aborted) { stopped = true; break; }
        await new Promise((r) => setTimeout(r, 18));
        out += t;
        onEvent({ type: "delta", text: t });
      }
      const s2 = load();
      (s2.messages[conversationId] ??= []).push({
        id: messageId, conversationId, role: "assistant", content: out,
        status: stopped ? "stopped" : "complete", createdAt: now(),
      });
      save(s2);
      if (!stopped) onEvent({ type: "done" });
    },
    async stopGeneration() {},
    async deleteConversation(id) {
      const s = load();
      s.conversations = s.conversations.filter((c) => c.id !== id);
      delete s.messages[id];
      save(s);
    },
  };
}
