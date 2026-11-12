import { ArrowDown, Menu, PanelLeftOpen, SquarePen } from "lucide-react";
import { useEffect, useState } from "react";
import { useChat } from "@/state/chat-context";
import { useAutoScroll } from "@/hooks/use-auto-scroll";
import { cn } from "@/lib/utils";
import { Composer } from "./composer";
import { Logo } from "./logo";
import { Message } from "./message";
import { Sidebar } from "./sidebar";

const SUGGESTIONS = [
  "Por que meu useEffect executa duas vezes?",
  "Explique este erro: TypeError: undefined is not a function",
  "Revise uma query SQL lenta",
];

export function ChatApp() {
  const { messages, isGenerating, send, stop, retry, newChat, loadError, mode } = useChat();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const last = messages[messages.length - 1];
  const { ref, onScroll, atBottom, scrollToBottom } = useAutoScroll(`${messages.length}:${last?.content.length ?? 0}`);
  const empty = messages.length === 0;

  useEffect(() => {
    if (!mobileOpen) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [mobileOpen]);

  return (
    <div className="flex h-dvh overflow-hidden bg-background text-foreground">
      {/* Desktop */}
      <aside className={cn("hidden shrink-0 overflow-hidden border-r border-border transition-[width] duration-300 ease-out md:block", collapsed ? "w-0 border-r-0" : "w-[268px]")}>
        <div className="h-full w-[268px]"><Sidebar onCollapse={() => setCollapsed(true)} /></div>
      </aside>
      {/* Mobile */}
      <div className={cn("fixed inset-0 z-40 md:hidden", mobileOpen ? "pointer-events-auto" : "pointer-events-none")} aria-hidden={!mobileOpen}>
        <div onClick={() => setMobileOpen(false)} className={cn("absolute inset-0 bg-overlay transition-opacity duration-300", mobileOpen ? "opacity-100" : "opacity-0")} />
        <div className={cn("absolute inset-y-0 left-0 w-[84%] max-w-[300px] shadow-xl transition-transform duration-300 ease-out", mobileOpen ? "translate-x-0" : "-translate-x-full")}>
          <Sidebar onCollapse={() => setMobileOpen(false)} onNavigate={() => setMobileOpen(false)} />
        </div>
      </div>

      <main className="relative flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-1 px-3">
          <button onClick={() => setMobileOpen(true)} aria-label="Abrir histórico" className="grid size-9 place-items-center rounded-lg text-muted-foreground hover:bg-hover hover:text-foreground md:hidden"><Menu className="size-5" /></button>
          {collapsed && <button onClick={() => setCollapsed(false)} aria-label="Expandir barra lateral" className="hidden size-9 place-items-center rounded-lg text-muted-foreground hover:bg-hover hover:text-foreground md:grid"><PanelLeftOpen className="size-[18px]" /></button>}
          <div className={cn("flex-1", collapsed ? "md:pl-1" : "md:hidden")}><span className={cn(!collapsed && "md:hidden", "inline-flex")}><Logo className="text-[17px]" /></span></div>
          {mode === "demo" && <span className="rounded-full border border-border px-2.5 py-0.5 text-[12px] text-muted-foreground">Demo</span>}
          <button onClick={newChat} aria-label="Nova conversa" className={cn("grid size-9 place-items-center rounded-lg text-muted-foreground hover:bg-hover hover:text-foreground", !collapsed && "md:hidden")}><SquarePen className="size-[18px]" /></button>
        </header>

        {loadError && <div role="alert" className="mx-auto mt-1 w-full max-w-[760px] px-4"><p className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-2 text-[13px] text-destructive">Falha ao comunicar com o servidor: {loadError}</p></div>}

        {empty ? (
          <div className="flex flex-1 flex-col items-center justify-center px-4 pb-[8vh]">
            <div className="w-full max-w-[720px] animate-rise">
              <h1 className="mb-2 text-center font-display text-[28px] font-semibold leading-[1.15] tracking-[-0.035em] sm:text-[40px]">Qual bug vamos resolver hoje?</h1>
              <p className="mb-8 text-center text-[15px] text-muted-foreground">Cole o erro, o trecho de código ou descreva o comportamento.</p>
              <Composer onSend={send} onStop={stop} generating={isGenerating} autoFocus />
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((s) => <button key={s} onClick={() => send(s)} className="rounded-full border border-input-border px-3.5 py-1.5 text-[13px] text-foreground/80 transition-colors hover:border-input-focus hover:bg-hover">{s}</button>)}
              </div>
            </div>
          </div>
        ) : (
          <>
            <div ref={ref} onScroll={onScroll} className="flex-1 overflow-y-auto scrollbar-thin" aria-live="polite">
              <div className="mx-auto flex w-full max-w-[760px] flex-col gap-8 px-4 pb-10 pt-4 sm:px-6">
                {messages.map((m, i) => <Message key={m.id} message={m} onRetry={retry} isLast={i === messages.length - 1} />)}
              </div>
            </div>
            <div className="relative shrink-0 px-3 pb-[max(12px,env(safe-area-inset-bottom))] sm:px-6">
              {!atBottom && <button onClick={() => scrollToBottom()} aria-label="Ir para o fim" className="absolute -top-12 left-1/2 grid size-9 -translate-x-1/2 place-items-center rounded-full border border-border bg-card text-foreground shadow-composer animate-rise"><ArrowDown className="size-4" /></button>}
              <div className="mx-auto max-w-[760px]">
                <Composer onSend={send} onStop={stop} generating={isGenerating} />
                <p className="py-2 text-center text-[12px] text-muted-foreground">{mode === "demo" ? "Modo demonstrativo: respostas locais, sem IA real." : "O DebugBase pode cometer erros. Verifique informações importantes."}</p>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
