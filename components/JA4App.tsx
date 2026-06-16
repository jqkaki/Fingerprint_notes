import { useMemo, useState } from "react";
import { analyzeJa4 } from "../lib/analyze.ts";
import {
  buildCustomMapping,
  createCustomMappingsExportJson,
  customMappingImportMaxBytes,
  customMappingLimit,
  dedupeCustomMappings,
  mergeMappings,
  parseCustomMappingsImportJson
} from "../lib/customMappings.ts";
import { fieldMatchesSearch } from "../lib/search.ts";
import { useLocalStorageMappings } from "../hooks/useLocalStorageMappings.ts";
import seedDatabase from "../data/ja4-database.json";
import type { JA4AnalysisResult, JA4Database, JA4Lookup, JA4Mapping } from "../types/ja4";
import { AnalyzePanel } from "./AnalyzePanel";
import { CustomMappingsPanel } from "./CustomMappingsPanel";
import { DatabasePanel } from "./DatabasePanel";
import { Hero } from "./Hero";
import { EmptyResult, ResultCard } from "./ResultCard";
import { Panel, StatusMessage } from "./ui";

const database = seedDatabase as JA4Database;
type StatusTone = "info" | "success" | "warning" | "error";

export function JA4App() {
  const [ja4, setJa4] = useState("");
  const [query, setQuery] = useState("");
  const [customJa4, setCustomJa4] = useState("");
  const [customLabel, setCustomLabel] = useState("");
  const [customNotes, setCustomNotes] = useState("");
  const [customStatus, setCustomStatus] = useState("");
  const [customStatusTone, setCustomStatusTone] = useState<StatusTone>("info");
  const [result, setResult] = useState<JA4AnalysisResult | null>(null);
  const [status, setStatus] = useState("");
  const [statusTone, setStatusTone] = useState<StatusTone>("info");
  const { lookups, setLookups, customMappings, setCustomMappings, persistLookups, persistCustomMappings } = useLocalStorageMappings();

  const allMappings = useMemo(() => mergeMappings(database.mappings, customMappings), [customMappings]);

  const filteredMappings = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allMappings.filter((item: JA4Mapping) => {
      if (!q) return true;
      return [item.ja4, item.label, item.application, item.library, item.device, item.os, item.notes, item.source].some((value) => fieldMatchesSearch(value, q));
    }).slice(0, 250);
  }, [allMappings, query]);

  const labelCount = useMemo(() => new Set(allMappings.map((item) => item.label).filter(Boolean)).size, [allMappings]);

  function homeView() {
    setJa4("");
    setQuery("");
    setCustomJa4("");
    setCustomLabel("");
    setCustomNotes("");
    setCustomStatus("");
    setCustomStatusTone("info");
    setResult(null);
    setStatus("");
    setStatusTone("info");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function analyzeValue(value = ja4) {
    const clean = value.trim();
    if (!clean) {
      setStatus("Enter a JA4 first.");
      setStatusTone("error");
      return;
    }

    const nextResult = analyzeJa4(clean, allMappings);
    const nextLookup: JA4Lookup = {
      id: `lookup-${globalThis.crypto?.randomUUID?.() ?? Date.now()}`,
      created_at: new Date().toISOString(),
      ja4: clean,
      matched: nextResult.matched,
      label: nextResult.label
    };
    const nextLookups = [nextLookup, ...(Array.isArray(lookups) ? lookups : [])].slice(0, 100);

    setJa4(clean);
    setResult(nextResult);
    setLookups(nextLookups);
    persistLookups(nextLookups);
    setQuery(clean);
    setStatus(nextResult.matched ? "" : nextResult.structure ? "No map. Structure decoded." : "No data.");
    setStatusTone(nextResult.structure ? "warning" : "error");
  }

  function saveCustomMapping() {
    const customResult = buildCustomMapping({ ja4: customJa4, label: customLabel, notes: customNotes });
    if (!customResult.mapping) {
      setCustomStatus(`Not saved: ${customResult.error}`);
      setCustomStatusTone("error");
      return;
    }

    const nextCustomMappings = dedupeCustomMappings([
      customResult.mapping,
      ...customMappings.filter((item) => item.ja4.toLowerCase() !== customResult.mapping?.ja4.toLowerCase())
    ]).slice(0, customMappingLimit);
    const nextAllMappings = mergeMappings(database.mappings, nextCustomMappings);
    const storageResult = persistCustomMappings(nextCustomMappings);

    setCustomMappings(nextCustomMappings);
    setCustomJa4("");
    setCustomLabel("");
    setCustomNotes("");
    setJa4(customResult.mapping.ja4);
    setQuery(customResult.mapping.ja4);
    setResult(analyzeJa4(customResult.mapping.ja4, nextAllMappings));
    setCustomStatus(storageResult.ok ? customResult.warning || "Saved." : `Saved for this session only. ${storageResult.error}`);
    setCustomStatusTone(!storageResult.ok || customResult.warning ? "warning" : "success");
  }

  function exportCustomMappings() {
    if (!customMappings.length) {
      setCustomStatus("Nothing to export yet.");
      setCustomStatusTone("warning");
      return;
    }

    const json = createCustomMappingsExportJson(customMappings);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ja4-custom-mappings-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    setCustomStatus(`Exported ${customMappings.length} custom JA4 mapping${customMappings.length === 1 ? "" : "s"}.`);
    setCustomStatusTone("success");
  }

  async function importCustomMappings(file: File) {
    const name = file.name.toLowerCase();
    if (!name.endsWith(".json")) {
      setCustomStatus("Import stopped: choose a .json file.");
      setCustomStatusTone("error");
      return;
    }

    if (file.size > customMappingImportMaxBytes) {
      setCustomStatus("Import stopped: file is too large.");
      setCustomStatusTone("error");
      return;
    }

    let text = "";
    try {
      text = await file.text();
    } catch {
      setCustomStatus("Import stopped: could not read the file.");
      setCustomStatusTone("error");
      return;
    }

    const importResult = parseCustomMappingsImportJson(text);
    if (importResult.error) {
      setCustomStatus(importResult.error);
      setCustomStatusTone("error");
      return;
    }

    const importedKeys = new Set(importResult.mappings.map((mapping) => mapping.ja4.toLowerCase()));
    const nextCustomMappings = dedupeCustomMappings([
      ...importResult.mappings,
      ...customMappings.filter((mapping) => !importedKeys.has(mapping.ja4.toLowerCase()))
    ]).slice(0, customMappingLimit);
    const storageResult = persistCustomMappings(nextCustomMappings);

    setCustomMappings(nextCustomMappings);
    setCustomStatus(
      storageResult.ok
        ? `Imported ${importResult.accepted} custom JA4 mapping${importResult.accepted === 1 ? "" : "s"}. ${importResult.warning}`.trim()
        : `Imported for this session only. ${storageResult.error}`
    );
    setCustomStatusTone(storageResult.ok && !importResult.warning ? "success" : "warning");
  }

  function deleteCustomMapping(mapping: JA4Mapping) {
    if (!window.confirm(`Delete custom JA4 ${mapping.ja4}?`)) return;

    const nextCustomMappings = customMappings.filter((item) => item.id !== mapping.id);
    const nextAllMappings = mergeMappings(database.mappings, nextCustomMappings);
    const storageResult = persistCustomMappings(nextCustomMappings);

    setCustomMappings(nextCustomMappings);
    if (result?.ja4.toLowerCase() === mapping.ja4.toLowerCase()) {
      setResult(analyzeJa4(result.ja4, nextAllMappings));
    }
    setCustomStatus(storageResult.ok ? "Deleted." : `Deleted for this session only. ${storageResult.error}`);
    setCustomStatusTone(storageResult.ok ? "success" : "warning");
  }

  return (
    <main className="security-grid relative min-h-screen overflow-hidden px-4 py-6 sm:px-6 lg:px-8">
      <div className="orb orb-one" />
      <div className="orb orb-two" />
      <div className="orb orb-three" />
      <div className="orb orb-four" />
      <div className="relative z-10 mx-auto max-w-7xl space-y-5">
        <Hero mappingCount={allMappings.length} labelCount={labelCount} customCount={customMappings.length} onHome={homeView} />

        {status ? <StatusMessage tone={statusTone}>{status}</StatusMessage> : null}

        <section className="grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
          <AnalyzePanel ja4={ja4} onJa4Change={setJa4} onAnalyze={() => analyzeValue()} />
          <Panel>{result ? <ResultCard result={result} /> : <EmptyResult />}</Panel>
        </section>

        <section>
          <CustomMappingsPanel
            mappings={customMappings}
            ja4={customJa4}
            label={customLabel}
            notes={customNotes}
            status={customStatus}
            statusTone={customStatusTone}
            onJa4Change={setCustomJa4}
            onLabelChange={setCustomLabel}
            onNotesChange={setCustomNotes}
            onSave={saveCustomMapping}
            onExport={exportCustomMappings}
            onImport={importCustomMappings}
            onDelete={deleteCustomMapping}
            onClearStatus={() => {
              setCustomStatus("");
              setCustomStatusTone("info");
            }}
          />
        </section>

        <section>
          <DatabasePanel mappings={filteredMappings} query={query} onQueryChange={setQuery} onHome={homeView} />
        </section>
      </div>
    </main>
  );
}
