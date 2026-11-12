import { createFileRoute } from "@tanstack/react-router";
import { ChatApp } from "@/components/chat/chat-app";
import { ChatProvider } from "@/state/chat-context";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DebugBase — Assistente de depuração" },
      { name: "description", content: "DebugBase: ambiente privado de conversas com IA para depurar código." },
      { property: "og:title", content: "DebugBase — Assistente de depuração" },
      { property: "og:description", content: "Ambiente privado de conversas com IA para depurar código." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <ChatProvider>
      <ChatApp />
    </ChatProvider>
  ),
});
