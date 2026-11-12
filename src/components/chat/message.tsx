import { AlertCircle, Check, Copy, RotateCcw } from "lucide-react";
import { useCopy } from "@/hooks/use-copy";
import type { Message as Msg } from "@/types/chat";
import { Markdown } from "./markdown";

export function Message({ message, onRetry, isLast }: { message: Msg; onRetry: () => void; isLast: boolean }) {
  const { copied, copy } = useCopy();
  if (message.role === "user") {
    return (
      <div className="flex justify-end animate-rise">
        <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-[20px] bg-bubble px-4 py-2.5 text-[15px] leading-[1.6] text-bubble-foreground">{message.content}</div>
      </div>
    );
  }
  const streaming = message.status === "streaming";
  return (
    <div className="group flex gap-3.5 animate-rise">
      <span aria-hidden className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border border-border bg-card font-mono text-[11px] font-semibold text-accent-brand">db</span>
      <div className="min-w-0 flex-1">
        {streaming && !message.content ? (
          <div className="flex h-7 items-center gap-1" role="status" aria-label="Gerando resposta">
            {[0, 1, 2].map((i) => <span key={i} className="size-1.5 animate-pulse-dot rounded-full bg-muted-foreground" style={{ animationDelay: `${i * 160}ms` }} />)}
          </div>
        ) : (
          <div className={streaming ? "streaming" : undefined}><Markdown content={message.content} /></div>
        )}
        {message.status === "error" && (
          <div role="alert" className="mt-2 flex flex-wrap items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 text-[14px] text-destructive">
            <AlertCircle className="size-4 shrink-0" />
            <span className="flex-1">{message.error || "Não foi possível obter a resposta."}</span>
            {isLast && <button onClick={onRetry} className="inline-flex items-center gap-1.5 rounded-full border border-destructive/30 px-3 py-1 text-[13px] font-medium transition-colors hover:bg-destructive/10"><RotateCcw className="size-3.5" />Tentar novamente</button>}
          </div>
        )}
        {message.status === "stopped" && <p className="mt-2 text-[13px] text-muted-foreground">Geração interrompida.</p>}
        {!streaming && message.content && (
          <div className="mt-2 flex opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100">
            <button onClick={() => copy(message.content)} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[13px] text-muted-foreground transition-colors hover:bg-hover hover:text-foreground" aria-label="Copiar resposta">
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}{copied ? "Copiado" : "Copiar"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
