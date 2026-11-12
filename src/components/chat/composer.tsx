import { ArrowUp, Square } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export function Composer({ onSend, onStop, generating, autoFocus }: { onSend: (t: string) => void; onStop: () => void; generating: boolean; autoFocus?: boolean }) {
  const [value, setValue] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 220) + "px";
  }, [value]);

  const submit = () => {
    if (!value.trim() || generating) return;
    onSend(value);
    setValue("");
  };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };
  const canSend = value.trim().length > 0;

  return (
    <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="rounded-[24px] border border-input-border bg-card p-2 pl-4 shadow-composer transition-[border-color,box-shadow] focus-within:border-input-focus">
      <label htmlFor="composer" className="sr-only">Mensagem para o DebugBase</label>
      <textarea
        id="composer" ref={ref} rows={1} value={value} autoFocus={autoFocus}
        onChange={(e) => setValue(e.target.value)} onKeyDown={onKey}
        placeholder="Descreva o problema ou cole um erro…"
        className="block max-h-[220px] min-h-[44px] w-full resize-none bg-transparent py-2.5 pr-2 text-[15px] leading-[1.55] text-foreground outline-none placeholder:text-muted-foreground"
      />
      <div className="flex items-center justify-between gap-2 pt-1">
        <span className="hidden pl-0.5 text-[12px] text-muted-foreground sm:block">Enter envia · Shift+Enter quebra linha</span>
        {generating ? (
          <button type="button" onClick={onStop} aria-label="Interromper geração" className="ml-auto grid size-9 place-items-center rounded-full bg-primary text-primary-foreground transition-transform hover:scale-105 active:scale-95">
            <Square className="size-3.5 fill-current" />
          </button>
        ) : (
          <button type="submit" disabled={!canSend} aria-label="Enviar mensagem" className={cn("ml-auto grid size-9 place-items-center rounded-full transition-all", canSend ? "bg-primary text-primary-foreground hover:opacity-85 active:scale-95" : "cursor-not-allowed bg-muted text-muted-foreground")}>
            <ArrowUp className="size-[18px]" strokeWidth={2.25} />
          </button>
        )}
      </div>
    </form>
  );
}
