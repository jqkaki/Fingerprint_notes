import { isCustomMapping } from "../lib/customMappings.ts";
import type { JA4Mapping } from "../types/ja4.ts";
import { Badge, Button, Panel } from "./ui";

export function DatabasePanel({ mappings, query, onQueryChange, onHome }: { mappings: JA4Mapping[]; query: string; onQueryChange: (value: string) => void; onHome: () => void }) {
  return (
    <Panel>
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-2xl font-black">JA4 Database</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">Search mappings.</p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:flex-row md:w-auto">
          <input
            className="w-full rounded-2xl border border-[var(--line)] bg-white/10 px-4 py-3 text-sm outline-none placeholder:text-white/35 focus:border-[var(--accent)] focus:bg-white/[0.14] md:w-[360px]"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search JA4 or label"
          />
          {query ? <Button tone="secondary" onClick={onHome}>Home</Button> : null}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-2xl border border-[var(--line)] bg-white/[0.04] px-4 py-3 text-sm text-[var(--muted)]">
        <span>{mappings.length} result{mappings.length === 1 ? "" : "s"}</span>
        <span className="text-xs uppercase tracking-[0.16em] text-[var(--subtle)]">Internal scroll</span>
      </div>

      <div className="database-scroll mt-4 h-[430px] overflow-auto rounded-3xl border border-[var(--line)]">
        <table className="w-full min-w-[920px] border-collapse text-left text-sm">
          <thead className="sticky top-0 z-10 bg-[#2b2250]/95 text-xs uppercase tracking-[0.18em] text-[var(--subtle)] backdrop-blur-xl">
            <tr><th className="p-3">JA4</th><th className="p-3">Label</th><th className="p-3">Application</th><th className="p-3">Library</th><th className="p-3">OS/Device</th><th className="p-3">Source</th></tr>
          </thead>
          <tbody>
            {mappings.map((mapping) => (
              <tr key={mapping.id} className="border-t border-[var(--line)] align-top">
                <td className="p-3 font-mono text-xs text-[var(--accent)]">{mapping.ja4}</td>
                <td className="p-3 font-semibold">{mapping.label}</td>
                <td className="p-3 text-[var(--muted)]">{mapping.application || "-"}</td>
                <td className="p-3 text-[var(--muted)]">{mapping.library || "-"}</td>
                <td className="p-3 text-[var(--muted)]">{[mapping.os, mapping.device].filter(Boolean).join(" / ") || "-"}</td>
                <td className="p-3">{isCustomMapping(mapping) ? <Badge tone="amber">Custom</Badge> : <Badge>FoxIO</Badge>}</td>
              </tr>
            ))}
            {!mappings.length ? (
              <tr>
                <td className="p-8 text-center text-[var(--muted)]" colSpan={6}>No matches.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
