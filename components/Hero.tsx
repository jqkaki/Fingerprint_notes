import { Metric } from "./ui";

export function Hero({ mappingCount, labelCount, customCount, onHome }: { mappingCount: number; labelCount: number; customCount: number; onHome: () => void }) {
  return (
    <header className="hero-panel panel-glow rounded-[38px] border border-[var(--line)] p-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <button
            type="button"
            onClick={onHome}
            className="max-w-3xl text-left text-5xl font-extrabold tracking-[-0.055em] text-[var(--text)] transition hover:text-white focus:outline-none focus-visible:outline-none sm:text-6xl"
          >
            JA4 fingerprint notes
          </button>
        </div>
        <div className="glass-card rounded-3xl border border-[var(--line)] p-4 lg:w-[390px]">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--subtle)]">Database</p>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <Metric label="JA4s" value={mappingCount} />
            <Metric label="Labels" value={labelCount} />
            <Metric label="Custom" value={customCount} />
          </div>
        </div>
      </div>
    </header>
  );
}
