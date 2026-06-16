import { parseJa4Structure, sanitizeJa4 } from "./analyze.ts";
import type { JA4Mapping } from "../types/ja4.ts";

export const customMappingStorageKey = "ja4-custom-mappings";
export const customMappingSource = "Local custom mapping";
export const customMappingLimit = 500;
export const customMappingImportMaxBytes = 256 * 1024;
export const customMappingExportAppName = "JA4 fingerprint notes";

export interface CustomMappingInput {
  ja4: unknown;
  label: unknown;
  notes?: unknown;
}

export interface CustomMappingResult {
  mapping: JA4Mapping | null;
  error: string;
  warning: string;
}

export interface CustomMappingImportResult {
  mappings: JA4Mapping[];
  accepted: number;
  skipped: number;
  error: string;
  warning: string;
}

export function sanitizeText(value: unknown, limit: number) {
  if (typeof value !== "string" && typeof value !== "number") return "";
  return String(value).replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, limit);
}

export function isCustomMapping(mapping: Pick<JA4Mapping, "source">) {
  return mapping.source === customMappingSource;
}

function customId() {
  return `custom-${globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`}`;
}

export function buildCustomMapping(input: CustomMappingInput, now = new Date().toISOString()): CustomMappingResult {
  const ja4 = sanitizeJa4(input.ja4);
  if (!ja4) return { mapping: null, error: "Enter a JA4 fingerprint first.", warning: "" };

  const structure = parseJa4Structure(ja4);
  if (!structure) return { mapping: null, error: "Enter a complete JA4 with three underscore-separated parts.", warning: "" };

  const label = sanitizeText(input.label, 120) || "Custom JA4";
  const notes = sanitizeText(input.notes, 500);

  return {
    error: "",
    warning: structure.issues.length ? `Saved with format warning: ${structure.issues.join(" ")}` : "",
    mapping: {
      id: customId(),
      ja4,
      application: "",
      library: "",
      device: "",
      os: "",
      label,
      notes,
      source: customMappingSource,
      imported_at: now
    }
  };
}

export function normalizeStoredCustomMappings(value: unknown): JA4Mapping[] {
  if (!Array.isArray(value)) return [];

  const mappings: JA4Mapping[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const record = item as Partial<JA4Mapping>;
    const result = buildCustomMapping({
      ja4: record.ja4,
      label: record.label,
      notes: record.notes
    }, sanitizeText(record.imported_at, 64) || new Date(0).toISOString());
    if (!result.mapping) continue;
    mappings.push({
      ...result.mapping,
      id: sanitizeText(record.id, 100) || result.mapping.id
    });
  }

  return dedupeCustomMappings(mappings).slice(0, customMappingLimit);
}

export function dedupeCustomMappings(mappings: JA4Mapping[]) {
  const seen = new Set<string>();
  const deduped: JA4Mapping[] = [];
  for (const mapping of mappings) {
    const key = mapping.ja4.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(mapping);
  }
  return deduped;
}

export function mergeMappings(baseMappings: JA4Mapping[], customMappings: JA4Mapping[]) {
  const byJa4 = new Map<string, JA4Mapping>();
  for (const mapping of baseMappings) byJa4.set(mapping.ja4.toLowerCase(), mapping);
  for (const mapping of customMappings) byJa4.set(mapping.ja4.toLowerCase(), mapping);
  return Array.from(byJa4.values());
}

function exportRow(mapping: JA4Mapping) {
  return {
    ja4: mapping.ja4,
    label: mapping.label,
    notes: mapping.notes,
    imported_at: mapping.imported_at
  };
}

function importedRows(value: unknown): unknown[] | null {
  if (Array.isArray(value)) return value;
  if (!value || typeof value !== "object") return null;
  const record = value as { mappings?: unknown };
  return Array.isArray(record.mappings) ? record.mappings : null;
}

export function createCustomMappingsExportJson(mappings: JA4Mapping[], now = new Date().toISOString()) {
  const safeMappings = normalizeStoredCustomMappings(mappings);
  return `${JSON.stringify({
    app: customMappingExportAppName,
    version: 1,
    exported_at: now,
    mappings: safeMappings.map(exportRow)
  }, null, 2)}\n`;
}

export function parseCustomMappingsImportJson(text: unknown): CustomMappingImportResult {
  if (typeof text !== "string" || !text.trim()) {
    return { mappings: [], accepted: 0, skipped: 0, error: "Import stopped: the file is empty.", warning: "" };
  }

  if (text.length > customMappingImportMaxBytes) {
    return { mappings: [], accepted: 0, skipped: 0, error: "Import stopped: the file is too large.", warning: "" };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { mappings: [], accepted: 0, skipped: 0, error: "Import stopped: choose a valid JSON file.", warning: "" };
  }

  const rows = importedRows(parsed);
  if (!rows) {
    return { mappings: [], accepted: 0, skipped: 0, error: "Import stopped: JSON must contain a mappings array.", warning: "" };
  }

  const mappings = normalizeStoredCustomMappings(rows);
  const skipped = Math.max(rows.length - mappings.length, 0);
  if (!mappings.length) {
    return { mappings: [], accepted: 0, skipped, error: "Import stopped: no valid custom JA4 mappings found.", warning: "" };
  }

  return {
    mappings,
    accepted: mappings.length,
    skipped,
    error: "",
    warning: skipped ? `Skipped ${skipped} invalid or duplicate row${skipped === 1 ? "" : "s"}.` : ""
  };
}
