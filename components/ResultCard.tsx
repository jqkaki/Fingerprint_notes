import type { JA4AnalysisResult } from "../types/ja4.ts";
import { Badge, Metric } from "./ui";

export function ResultCard({ result }: { result: JA4AnalysisResult }) {
  return (
    <div className="result-art rounded-3xl pr-1">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-2xl font-black">{result.matched ? "Result" : result.structure ? "Decoded" : "No data"}</h2>
          <p className="mt-2 break-all font-mono text-sm text-[var(--accent)]">{result.ja4}</p>
        </div>
        <div className="flex min-w-[8.8rem] justify-end">
          <Badge tone={result.matched ? "ok" : result.structure ? "amber" : "danger"}>{result.matched ? "Mapped" : "Unmapped"}</Badge>
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <InfoBox title="Mapping" body={result.summary} />
        <InfoBox title="Family" body={result.family} />
        <InfoBox title="Label" body={result.label} />
        <InfoBox title="Notes" body={result.mapping?.notes || "No notes."} />
      </div>

      {result.structure ? <StructurePanel result={result} /> : null}

      <div className="mt-5 space-y-2">
        {result.guidance.map((item) => <div key={item} className="rounded-2xl border border-[var(--line)] bg-white/[0.04] p-3 text-sm text-[var(--muted)]">{item}</div>)}
      </div>
    </div>
  );
}

export function EmptyResult() {
  return (
    <div className="empty-result-art min-h-[300px] rounded-3xl border border-[var(--line)] bg-white/[0.04]" aria-label="Enter a JA4 to decode or map a fingerprint.">
      <span className="sr-only">Enter a JA4 to decode or map a fingerprint.</span>
    </div>
  );
}

function StructurePanel({ result }: { result: JA4AnalysisResult }) {
  const structure = result.structure;
  if (!structure) return null;

  const countValue = (value: number | null) => value === null ? "Unknown" : value;

  return (
    <div className="mt-5 space-y-4">
      <div className="rounded-3xl border border-[var(--line)] bg-black/15 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-bold uppercase tracking-[0.18em] text-[var(--subtle)]">Structure</h3>
          <div className="flex min-w-[8.8rem] justify-end">
            <Badge tone={structure.is_valid ? "ok" : "amber"}>{structure.is_valid ? "Valid shape" : "Review shape"}</Badge>
          </div>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Metric label="Transport" value={structure.transport} />
          <Metric label="TLS" value={structure.tls_version} />
          <Metric label="SNI" value={structure.sni_mode} />
          <Metric label="Ciphers" value={countValue(structure.cipher_count)} />
          <Metric label="Extensions" value={countValue(structure.extension_count)} />
          <Metric label="ALPN" value={structure.alpn} />
          <Metric label="JA4_b" value={<span className="font-mono text-xs">{structure.cipher_hash}</span>} />
          <Metric label="JA4_c" value={<span className="font-mono text-xs">{structure.extension_hash}</span>} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="rounded-3xl border border-[var(--line)] bg-white/[0.06] p-4">
          <h3 className="text-sm font-bold uppercase tracking-[0.18em] text-[var(--subtle)]">JA4_a</h3>
          <div className="mt-3 space-y-2">
            <DecodedRow label="Protocol" code={structure.protocol_code} value={structure.transport} />
            <DecodedRow label="TLS" code={structure.tls_version_code} value={structure.tls_version} />
            <DecodedRow label="SNI" code={structure.sni_code} value={structure.sni_mode} />
            <DecodedRow label="Ciphers" code={String(structure.cipher_count ?? "??").padStart(2, "0")} value={`${countValue(structure.cipher_count)} suites`} />
            <DecodedRow label="Extensions" code={String(structure.extension_count ?? "??").padStart(2, "0")} value={`${countValue(structure.extension_count)} extensions`} />
            <DecodedRow label="ALPN" code={structure.alpn_code || "??"} value={structure.alpn} />
          </div>
        </div>

        <div className="rounded-3xl border border-[var(--line)] bg-white/[0.06] p-4">
          <h3 className="text-sm font-bold uppercase tracking-[0.18em] text-[var(--subtle)]">Signals</h3>
          <div className="mt-3 space-y-2">
            {structure.interpretation.map((item) => (
              <div key={item} className="rounded-2xl border border-[var(--line)] bg-black/10 p-3 text-sm leading-6 text-[var(--muted)]">{item}</div>
            ))}
            {structure.issues.map((item) => (
              <div key={item} className="rounded-2xl border border-amber-200/30 bg-amber-200/10 p-3 text-sm leading-6 text-amber-100">{item}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function DecodedRow({ label, code, value }: { label: string; code: string; value: string }) {
  return (
    <div className="grid gap-2 rounded-2xl border border-[var(--line)] bg-black/10 p-3 sm:grid-cols-[0.7fr_0.35fr_1.4fr] sm:items-center">
      <span className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--subtle)]">{label}</span>
      <span className="font-mono text-sm font-black text-[var(--accent)]">{code}</span>
      <span className="text-sm text-[var(--muted)]">{value}</span>
    </div>
  );
}

function InfoBox({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-3xl border border-[var(--line)] bg-white/[0.07] p-4">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--subtle)]">{title}</p>
      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{body}</p>
    </div>
  );
}
