import { Check, Copy } from "lucide-react";
import { useCopy } from "@/hooks/use-copy";
import type { ReactNode } from "react";

export function CodeBlock({ language, raw, children }: { language?: string | undefined; raw: string; children: ReactNode }) {
  const { copied, copy } = useCopy();
  return (
    <div className="my-4 overflow-hidden rounded-xl border border-border bg-code">
      <div className="flex items-center justify-between border-b border-border px-4 py-2 font-mono text-[12px] text-muted-foreground">
        <span>{language || "texto"}</span>
        <button type="button" onClick={() => copy(raw)} className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 transition-colors hover:bg-hover hover:text-foreground" aria-label="Copiar código">
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          {copied ? "Copiado" : "Copiar"}
        </button>
      </div>
      <pre className="overflow-x-auto px-4 py-3.5 font-mono text-[13px] leading-[1.65]"><code className={language ? `hljs language-${language}` : "hljs"}>{children}</code></pre>
    </div>
  );
}
