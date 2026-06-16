import test from "node:test";
import assert from "node:assert/strict";
import {
  buildCustomMapping,
  createCustomMappingsExportJson,
  customMappingExportAppName,
  customMappingSource,
  isCustomMapping,
  mergeMappings,
  normalizeStoredCustomMappings,
  parseCustomMappingsImportJson
} from "../lib/customMappings.ts";
import type { JA4Mapping } from "../types/ja4.ts";

const baseMapping: JA4Mapping = {
  id: "base",
  ja4: "t13d1412h2_e33ad33b3d25_6b314db333b6",
  application: "Base",
  library: "",
  device: "",
  os: "",
  label: "Bundled label",
  notes: "",
  source: "Bundled",
  imported_at: "2026-01-01T00:00:00.000Z"
};

test("builds a safe custom JA4 mapping", () => {
  const result = buildCustomMapping({
    ja4: " t12d160700_8cdfa2d4673b_18dd7303c4a5 ",
    label: "<b>Internal scanner</b>",
    notes: "<img src=x onerror=alert(1)>"
  }, "2026-01-01T00:00:00.000Z");

  assert.equal(result.error, "");
  assert.equal(result.mapping?.ja4, "t12d160700_8cdfa2d4673b_18dd7303c4a5");
  assert.equal(result.mapping?.label, "<b>Internal scanner</b>");
  assert.equal(result.mapping?.notes, "<img src=x onerror=alert(1)>");
  assert.equal(result.mapping?.source, customMappingSource);
  assert.equal(isCustomMapping(result.mapping!), true);
});

test("rejects malformed custom JA4 values", () => {
  const incomplete = buildCustomMapping({ ja4: "not-a-ja4", label: "Bad" });
  assert.equal(incomplete.mapping, null);
  assert.match(incomplete.error, /complete JA4/);
});

test("saves complete JA4 values with format warnings", () => {
  const invalidHash = buildCustomMapping({ ja4: "t12d160700_nothex_bad", label: "Bad" });
  assert.equal(invalidHash.error, "");
  assert.equal(invalidHash.mapping?.ja4, "t12d160700_nothex_bad");
  assert.match(invalidHash.warning, /format warning/);
});

test("normalizes stored custom mappings and skips unsafe rows", () => {
  const normalized = normalizeStoredCustomMappings([
    {
      id: "one",
      ja4: "t12d160700_8cdfa2d4673b_18dd7303c4a5",
      label: "Custom",
      notes: "ok",
      source: "tampered"
    },
    { ja4: "bad", label: "bad" },
    null
  ]);

  assert.equal(normalized.length, 1);
  assert.equal(normalized[0].source, customMappingSource);
});

test("custom mappings override bundled mappings with the same JA4", () => {
  const custom = buildCustomMapping({
    ja4: baseMapping.ja4,
    label: "Local override"
  }).mapping!;
  const merged = mergeMappings([baseMapping], [custom]);

  assert.equal(merged.length, 1);
  assert.equal(merged[0].label, "Local override");
  assert.equal(merged[0].source, customMappingSource);
});

test("exports custom mappings as a small JSON backup", () => {
  const custom = buildCustomMapping({
    ja4: "t12d160700_8cdfa2d4673b_18dd7303c4a5",
    label: "Internal scanner",
    notes: "local note"
  }, "2026-01-01T00:00:00.000Z").mapping!;
  const json = createCustomMappingsExportJson([custom], "2026-01-02T00:00:00.000Z");
  const parsed = JSON.parse(json) as { app: string; mappings: Array<Record<string, unknown>> };

  assert.equal(parsed.app, customMappingExportAppName);
  assert.equal(parsed.mappings.length, 1);
  assert.equal(parsed.mappings[0].ja4, custom.ja4);
  assert.equal(parsed.mappings[0].label, "Internal scanner");
  assert.equal(parsed.mappings[0].source, undefined);
});

test("imports custom mappings from the backup object format", () => {
  const result = parseCustomMappingsImportJson(JSON.stringify({
    app: customMappingExportAppName,
    mappings: [
      {
        ja4: "t12d160700_8cdfa2d4673b_18dd7303c4a5",
        label: "<script>alert(1)</script>",
        notes: "<img src=x onerror=alert(1)>",
        source: "tampered"
      },
      { ja4: "bad", label: "bad" }
    ]
  }));

  assert.equal(result.error, "");
  assert.equal(result.accepted, 1);
  assert.equal(result.skipped, 1);
  assert.equal(result.mappings[0].label, "<script>alert(1)</script>");
  assert.equal(result.mappings[0].notes, "<img src=x onerror=alert(1)>");
  assert.equal(result.mappings[0].source, customMappingSource);
});

test("rejects invalid custom mapping import files", () => {
  const badJson = parseCustomMappingsImportJson("{not json");
  const wrongShape = parseCustomMappingsImportJson(JSON.stringify({ rows: [] }));

  assert.match(badJson.error, /valid JSON/);
  assert.match(wrongShape.error, /mappings array/);
});
