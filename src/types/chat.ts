export type Role = "user" | "assistant";
export type MessageStatus = "complete" | "streaming" | "error" | "stopped";

export interface Message {
  id: string;
  conversationId: string;
  role: Role;
  content: string;
  status: MessageStatus;
  createdAt: string;
  error?: string;
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

/** Eventos emitidos durante o streaming de uma resposta (mapeiam 1:1 para eventos SSE). */
export type StreamEvent =
  | { type: "start"; messageId: string }
  | { type: "delta"; text: string }
  | { type: "done" }
  | { type: "error"; message: string };

export interface SendMessageInput {
  conversationId: string;
  content: string;
}

export interface ChatService {
  readonly mode: "demo" | "http";
  createConversation(title?: string): Promise<Conversation>;
  listConversations(): Promise<Conversation[]>;
  getMessages(conversationId: string): Promise<Message[]>;
  /** Envia a mensagem do usuário e transmite a resposta. Cancelável via signal. */
  sendMessage(
    input: SendMessageInput,
    onEvent: (e: StreamEvent) => void,
    signal: AbortSignal,
  ): Promise<void>;
  stopGeneration(conversationId: string): Promise<void>;
  deleteConversation(conversationId: string): Promise<void>;
}
