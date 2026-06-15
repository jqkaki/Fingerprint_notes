import { Component, StrictMode, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { JA4App } from "../components/JA4App";
import "./styles.css";

class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <main className="security-grid min-h-screen px-6 py-8 text-[var(--text)]">
        <section className="mx-auto max-w-3xl rounded-[32px] border border-[var(--line)] bg-[var(--panel)] p-6 shadow-2xl backdrop-blur-2xl">
          <h1 className="text-3xl font-black">JA4 fingerprint notes</h1>
          <p className="mt-3 text-sm text-[var(--muted)]">The page hit a browser-side error instead of rendering.</p>
          <pre className="mt-5 overflow-auto rounded-2xl border border-[var(--line)] bg-black/25 p-4 text-sm text-[var(--muted)]">
            {this.state.error.message}
          </pre>
        </section>
      </main>
    );
  }
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <JA4App />
    </ErrorBoundary>
  </StrictMode>
);
