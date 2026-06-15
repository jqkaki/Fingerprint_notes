import { parseJa4Structure, sanitizeJa4 } from "./analyze.ts";
import type { JA4Mapping } from "../types/ja4.ts";

export const customMappingStorageKey = "ja4-custom-mappings";
export const customMappingSource = "Local custom mapping";
export const customMappingLimit = 500;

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
