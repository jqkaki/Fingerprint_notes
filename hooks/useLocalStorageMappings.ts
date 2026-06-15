import { useEffect, useState } from "react";
import { customMappingLimit, customMappingStorageKey, normalizeStoredCustomMappings } from "../lib/customMappings.ts";
import type { JA4Lookup, JA4Mapping } from "../types/ja4.ts";

const lookupStorageKey = "ja4-fingerprint-lookups";

export interface StorageResult {
  ok: boolean;
  error: string;
}

function loadLookups(): JA4Lookup[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(lookupStorageKey) ?? "[]") as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is JA4Lookup => Boolean(item) && typeof item === "object" && typeof (item as JA4Lookup).ja4 === "string")
      .slice(0, 100);
  } catch {
    return [];
  }
}

function loadCustomMappings(): JA4Mapping[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(customMappingStorageKey) ?? "[]") as unknown;
    return normalizeStoredCustomMappings(parsed);
  } catch {
    return [];
  }
}

function persistLookups(lookups: JA4Lookup[]) {
  try {
    window.localStorage.setItem(lookupStorageKey, JSON.stringify(lookups.slice(0, 100)));
  } catch {
    // Private/restricted browser contexts can block LocalStorage; lookup still works.
  }
}

function persistCustomMappings(mappings: JA4Mapping[]): StorageResult {
  try {
    const safeMappings = normalizeStoredCustomMappings(mappings).slice(0, customMappingLimit);
    if (!safeMappings.length) {
      window.localStorage.removeItem(customMappingStorageKey);
      return window.localStorage.getItem(customMappingStorageKey) === null
        ? { ok: true, error: "" }
        : { ok: false, error: "Storage did not clear." };
    }

    window.localStorage.setItem(customMappingStorageKey, JSON.stringify(safeMappings));
    const stored = JSON.parse(window.localStorage.getItem(customMappingStorageKey) ?? "[]") as unknown;
    const verified = normalizeStoredCustomMappings(stored);
    const verifiedKeys = new Set(verified.map((item) => item.ja4.toLowerCase()));
    const missing = safeMappings.find((item) => !verifiedKeys.has(item.ja4.toLowerCase()));
    if (missing) return { ok: false, error: "Storage did not persist the JA4." };
    return { ok: true, error: "" };
  } catch {
    return { ok: false, error: "LocalStorage unavailable or full." };
  }
}

export function useLocalStorageMappings() {
  const [lookups, setLookups] = useState<JA4Lookup[]>([]);
  const [customMappings, setCustomMappings] = useState<JA4Mapping[]>([]);

  useEffect(() => {
    setLookups(loadLookups());
    setCustomMappings(loadCustomMappings());
  }, []);

  return { lookups, setLookups, customMappings, setCustomMappings, persistLookups, persistCustomMappings };
}
