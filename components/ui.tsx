import type { ReactNode } from "react";

export function Panel({ children }: { children: ReactNode }) {
  return <section className="panel-glow rounded-[32px] border border-[var(--line)] bg-[var(--panel)] p-5 backdrop-blur-2xl">{children}</section>;
}

export function Button({ children, onClick, tone = "primary" }: { children: ReactNode; onClick: () => void; tone?: "primary" | "secondary" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-2xl border px-4 py-2 text-sm font-bold transition hover:-translate-y-0.5 ${tone === "primary" ? "primary-action text-white" : "border-[var(--line-strong)] bg-white/[0.08] text-[var(--text)] shadow-lg shadow-purple-950/20"}`}
    >
      {children}
    </button>
  );
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "amber" | "ok" | "danger" }) {
  const classes = {
    neutral: "border-[var(--line)] bg-white/5 text-[var(--muted)]",
    amber: "border-amber-300/30 bg-amber-300/10 text-amber-100",
    ok: "border-green-300/30 bg-green-300/10 text-green-100",
    danger: "border-red-300/30 bg-red-300/10 text-red-100"
  };

  return <span className={`inline-flex items-center justify-center whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-bold leading-none ${classes[tone]}`}>{children}</span>;
}

export function Metric({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-2xl border border-[var(--line)] bg-white/[0.08] p-3">
      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--subtle)]">{label}</p>
      <p className="mt-1 text-sm font-black text-[var(--text)]">{value}</p>
    </div>
  );
}

export function StatusMessage({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "success" | "warning" | "error" }) {
  const classes = {
    info: "border-[var(--line)] bg-black/20 text-[var(--muted)]",
    success: "border-green-300/35 bg-green-300/10 text-green-100",
    warning: "border-amber-300/40 bg-amber-300/12 text-amber-100",
    error: "border-red-300/40 bg-red-300/12 text-red-100"
  };

  return <div className={`rounded-2xl border px-4 py-3 text-sm font-semibold ${classes[tone]}`}>{children}</div>;
}
