import { useRef } from "react";
import type { JA4Mapping } from "../types/ja4.ts";
import { Button, Panel, StatusMessage } from "./ui";

interface CustomMappingsPanelProps {
  mappings: JA4Mapping[];
  ja4: string;
  label: string;
  notes: string;
  status: string;
  statusTone: "info" | "success" | "warning" | "error";
  onJa4Change: (value: string) => void;
  onLabelChange: (value: string) => void;
  onNotesChange: (value: string) => void;
  onSave: () => void;
  onExport: () => void;
  onImport: (file: File) => void;
  onDelete: (mapping: JA4Mapping) => void;
  onClearStatus: () => void;
}

export function CustomMappingsPanel({ mappings, ja4, label, notes, status, statusTone, onJa4Change, onLabelChange, onNotesChange, onSave, onExport, onImport, onDelete, onClearStatus }: CustomMappingsPanelProps) {
  const importInputRef = useRef<HTMLInputElement | null>(null);

  return (
    <Panel>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-2xl font-black">Custom mappings</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">Backup or restore your local JA4 notes with JSON.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button tone="secondary" onClick={onExport}>Export JSON</Button>
          <Button tone="secondary" onClick={() => importInputRef.current?.click()}>Import JSON</Button>
          <input
            ref={importInputRef}
            className="sr-only"
            type="file"
            accept="application/json,.json"
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (file) onImport(file);
            }}
          />
        </div>
      </div>

      <div className="mt-5 grid gap-3 lg:grid-cols-[1.1fr_0.7fr]">
        <label className="block">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--subtle)]">JA4 fingerprint</span>
          <input
            className="mt-2 w-full rounded-2xl border border-[var(--line)] bg-white/10 px-4 py-3 font-mono text-sm outline-none transition placeholder:text-white/35 focus:border-[var(--accent)] focus:bg-white/[0.14]"
            value={ja4}
            onChange={(event) => {
              onJa4Change(event.target.value);
              onClearStatus();
            }}
            placeholder="t12d160700_8cdfa2d4673b_18dd7303c4a5"
          />
        </label>
        <label className="block">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--subtle)]">Label</span>
          <input
            className="mt-2 w-full rounded-2xl border border-[var(--line)] bg-white/10 px-4 py-3 text-sm outline-none transition placeholder:text-white/35 focus:border-[var(--accent)] focus:bg-white/[0.14]"
            value={label}
            onChange={(event) => {
              onLabelChange(event.target.value);
              onClearStatus();
            }}
            placeholder="Internal scanner"
          />
        </label>
        <label className="block lg:col-span-2">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--subtle)]">Notes</span>
          <textarea
            className="mt-2 min-h-24 w-full resize-y rounded-2xl border border-[var(--line)] bg-white/10 px-4 py-3 text-sm outline-none transition placeholder:text-white/35 focus:border-[var(--accent)] focus:bg-white/[0.14]"
            value={notes}
            onChange={(event) => {
              onNotesChange(event.target.value);
              onClearStatus();
            }}
            placeholder="Optional note"
          />
        </label>
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <Button onClick={onSave}>Save JA4</Button>
      </div>
      {status ? <div className="mt-4"><StatusMessage tone={statusTone}>{status}</StatusMessage></div> : null}

      <div className="mt-5 overflow-hidden rounded-3xl border border-[var(--line)]">
        {mappings.length ? (
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead className="bg-white/[0.06] text-xs uppercase tracking-[0.18em] text-[var(--subtle)]">
              <tr><th className="p-3">JA4</th><th className="p-3">Label</th><th className="p-3">Notes</th><th className="p-3">Action</th></tr>
            </thead>
            <tbody>
              {mappings.map((mapping) => (
                <tr key={mapping.id} className="border-t border-[var(--line)] align-top">
                  <td className="p-3 font-mono text-xs text-[var(--accent)]">{mapping.ja4}</td>
                  <td className="p-3 font-semibold">{mapping.label}</td>
                  <td className="p-3 text-[var(--muted)]">{mapping.notes || "-"}</td>
                  <td className="p-3"><Button tone="secondary" onClick={() => onDelete(mapping)}>Delete</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-5 text-sm text-[var(--muted)]">No custom mappings.</div>
        )}
      </div>
    </Panel>
  );
}
