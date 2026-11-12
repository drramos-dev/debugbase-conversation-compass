import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { chatService } from "@/services/api";
import type { Conversation, Message } from "@/types/chat";

interface ChatState {
  mode: "demo" | "http";
  conversations: Conversation[];
  activeId: string | null;
  messages: Message[];
  isGenerating: boolean;
  loadError: string | null;
  select(id: string | null): void;
  newChat(): void;
  send(content: string): Promise<void>;
  stop(): void;
  remove(id: string): Promise<void>;
  retry(): void;
}

const Ctx = createContext<ChatState | null>(null);
const tmpId = () => "tmp-" + Math.random().toString(36).slice(2);

export function ChatProvider({ children }: { children: ReactNode }) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isGenerating, setGenerating] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const lastPrompt = useRef<string>("");

  const refresh = useCallback(async () => {
    try {
      setConversations(await chatService.listConversations());
      setLoadError(null);
    } catch (e) {
      setLoadError((e as Error).message);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const select = useCallback(async (id: string | null) => {
    abortRef.current?.abort();
    setActiveId(id);
    if (!id) return setMessages([]);
    try {
      setMessages(await chatService.getMessages(id));
    } catch (e) {
      setLoadError((e as Error).message);
    }
  }, []);

  const send = useCallback(async (content: string) => {
    const text = content.trim();
    if (!text || isGenerating) return;
    lastPrompt.current = text;
    let convId = activeId;
    try {
      if (!convId) {
        const c = await chatService.createConversation(text.slice(0, 48));
        convId = c.id;
        setActiveId(c.id);
      }
    } catch (e) {
      setLoadError((e as Error).message);
      return;
    }
    const now = new Date().toISOString();
    const assistantId = tmpId();
    setMessages((m) => [
      ...m.filter((x) => x.status !== "error"),
      { id: tmpId(), conversationId: convId!, role: "user", content: text, status: "complete", createdAt: now },
      { id: assistantId, conversationId: convId!, role: "assistant", content: "", status: "streaming", createdAt: now },
    ]);
    const ac = new AbortController();
    abortRef.current = ac;
    setGenerating(true);
    const patch = (fn: (m: Message) => Message) =>
      setMessages((list) => list.map((m) => (m.id === assistantId ? fn(m) : m)));
    try {
      await chatService.sendMessage(
        { conversationId: convId!, content: text },
        (e) => {
          if (e.type === "delta") patch((m) => ({ ...m, content: m.content + e.text }));
          else if (e.type === "done") patch((m) => ({ ...m, status: "complete" }));
          else if (e.type === "error") patch((m) => ({ ...m, status: "error", error: e.message }));
        },
        ac.signal,
      );
      if (ac.signal.aborted) patch((m) => ({ ...m, status: "stopped" }));
      else patch((m) => (m.status === "streaming" ? { ...m, status: "complete" } : m));
    } catch (e) {
      if (ac.signal.aborted) patch((m) => ({ ...m, status: "stopped" }));
      else patch((m) => ({ ...m, status: "error", error: (e as Error).message || "Falha na conexão" }));
    } finally {
      setGenerating(false);
      abortRef.current = null;
      void refresh();
    }
  }, [activeId, isGenerating, refresh]);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    if (activeId) void chatService.stopGeneration(activeId).catch(() => {});
  }, [activeId]);

  const remove = useCallback(async (id: string) => {
    try {
      await chatService.deleteConversation(id);
      if (id === activeId) { setActiveId(null); setMessages([]); }
      await refresh();
    } catch (e) {
      setLoadError((e as Error).message);
    }
  }, [activeId, refresh]);

  const retry = useCallback(() => {
    if (!lastPrompt.current) return;
    setMessages((m) => {
      let i = -1;
      for (let k = m.length - 1; k >= 0; k--) if (m[k]?.role === "user") { i = k; break; }
      return i >= 0 ? m.slice(0, i) : m;
    });
    void send(lastPrompt.current);
  }, [send]);

  const value = useMemo<ChatState>(() => ({
    mode: chatService.mode, conversations, activeId, messages, isGenerating, loadError,
    select: (id) => void select(id), newChat: () => void select(null), send, stop, remove, retry,
  }), [conversations, activeId, messages, isGenerating, loadError, select, send, stop, remove, retry]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useChat() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useChat precisa de ChatProvider");
  return c;
}
