import { PanelLeftClose, SquarePen, Trash2 } from "lucide-react";
import { useChat } from "@/state/chat-context";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import type { Conversation } from "@/types/chat";

function group(list: Conversation[]) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const t = today.getTime(), day = 864e5;
  const g: Record<string, Conversation[]> = {};
  for (const c of list) {
    const d = new Date(c.updatedAt).getTime();
    const k = d >= t ? "Hoje" : d >= t - day ? "Ontem" : d >= t - 7 * day ? "Últimos 7 dias" : "Anteriores";
    (g[k] ??= []).push(c);
  }
  return Object.entries(g);
}

export function Sidebar({ onCollapse, onNavigate }: { onCollapse: () => void; onNavigate?: () => void }) {
  const { conversations, activeId, select, newChat, remove, mode } = useChat();
  return (
    <nav aria-label="Histórico de conversas" className="flex h-full w-full flex-col bg-sidebar">
      <div className="flex h-14 items-center justify-between px-4">
        <Logo />
        <button onClick={onCollapse} aria-label="Recolher barra lateral" className="grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-hover hover:text-foreground">
          <PanelLeftClose className="size-[18px]" />
        </button>
      </div>
      <div className="px-3 pb-2">
        <button onClick={() => { newChat(); onNavigate?.(); }} className="flex w-full items-center gap-2 rounded-full border border-input-border bg-card px-4 py-2 text-[14px] font-medium text-foreground transition-colors hover:border-input-focus hover:bg-hover">
          <SquarePen className="size-4" /> Nova conversa
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-2 pb-4 scrollbar-thin">
        {conversations.length === 0 && <p className="px-3 pt-6 text-[13px] text-muted-foreground">Nenhuma conversa ainda.</p>}
        {group(conversations).map(([label, items]) => (
          <section key={label} className="mt-4">
            <h3 className="px-3 pb-1 text-[12px] font-medium text-muted-foreground">{label}</h3>
            <ul>
              {items.map((c) => (
                <li key={c.id} className="group relative">
                  <button
                    onClick={() => { select(c.id); onNavigate?.(); }}
                    aria-current={c.id === activeId ? "page" : undefined}
                    className={cn("w-full truncate rounded-lg py-2 pl-3 pr-9 text-left text-[14px] transition-colors", c.id === activeId ? "bg-active text-foreground" : "text-foreground/80 hover:bg-hover")}
                  >{c.title || "Sem título"}</button>
                  <button
                    onClick={() => { if (confirm("Excluir esta conversa?")) void remove(c.id); }}
                    aria-label={`Excluir conversa ${c.title}`}
                    className="absolute right-1.5 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-muted-foreground opacity-100 transition-opacity hover:text-destructive md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
                  ><Trash2 className="size-3.5" /></button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {mode === "demo" && (
        <div className="m-3 rounded-xl border border-border bg-card px-3.5 py-3 text-[12px] leading-[1.5] text-muted-foreground">
          <span className="mb-0.5 flex items-center gap-1.5 font-medium text-foreground"><span className="size-1.5 rounded-full bg-warning" />Modo demonstrativo</span>
          Respostas locais fixas. Nenhuma IA está conectada.
        </div>
      )}
    </nav>
  );
}
