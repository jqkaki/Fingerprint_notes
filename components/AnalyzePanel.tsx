import { Button, Panel } from "./ui";

export function AnalyzePanel({ ja4, onJa4Change, onAnalyze }: { ja4: string; onJa4Change: (value: string) => void; onAnalyze: () => void }) {
  return (
    <Panel>
      <label className="block">
        <span className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--subtle)]">JA4 fingerprint</span>
        <input
          className="mt-2 w-full rounded-2xl border border-[var(--line)] bg-white/10 px-4 py-3 font-mono text-sm outline-none transition placeholder:text-white/35 focus:border-[var(--accent)] focus:bg-white/[0.14]"
          value={ja4}
          onChange={(event) => onJa4Change(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") onAnalyze();
          }}
        />
      </label>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button onClick={onAnalyze}>Analyze JA4</Button>
      </div>
    </Panel>
  );
}
