import { cn } from "@/lib/utils";

/** Logotipo tipográfico original: "debug" + "base" com um cursor de terminal. */
export function Logo({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-baseline font-display text-[19px] font-semibold tracking-[-0.03em] text-foreground select-none", className)} aria-label="DebugBase">
      {compact ? (
        <span aria-hidden className="grid size-8 place-items-center rounded-[10px] bg-foreground font-mono text-[13px] font-semibold text-background">db</span>
      ) : (
        <>
          <span aria-hidden>debug</span>
          <span aria-hidden className="text-accent-brand">base</span>
          <span aria-hidden className="ml-[2px] inline-block h-[0.9em] w-[0.42em] translate-y-[0.12em] animate-caret bg-accent-brand" />
        </>
      )}
    </span>
  );
}
