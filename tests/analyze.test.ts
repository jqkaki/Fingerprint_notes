import test from "node:test";
import assert from "node:assert/strict";
import { analyzeJa4, parseJa4Structure } from "../lib/analyze.ts";
import type { JA4Mapping } from "../types/ja4.ts";

const mapping: JA4Mapping = {
  id: "ja4-test",
  ja4: "t13d1412h2_e33ad33b3d25_6b314db333b6",
  application: "",
  library: "GoLang webhooks",
  device: "",
  os: "",
  label: "GoLang webhooks",
  notes: "",
  source: "test",
  imported_at: new Date().toISOString()
};

test("analyzes known JA4", () => {
  const result = analyzeJa4(mapping.ja4, [mapping]);
  assert.equal(result.matched, true);
  assert.equal(result.family, "Automation/tooling: Go");
});

test("analyzes unknown JA4", () => {
  const result = analyzeJa4("t13d0000h2_aaaaaaaaaaaa_bbbbbbbbbbbb", [mapping]);
  assert.equal(result.matched, false);
  assert.equal(result.label, "Unknown JA4");
  assert.equal(result.structure?.alpn, "HTTP/2");
});

test("parses JA4 structure", () => {
  const structure = parseJa4Structure(mapping.ja4);
  assert.equal(structure?.transport, "TCP/TLS");
  assert.equal(structure?.tls_version, "TLS 1.3");
  assert.equal(structure?.http_version, "HTTP/2");
  assert.equal(structure?.cipher_count, 14);
  assert.equal(structure?.extension_count, 12);
  assert.equal(structure?.cipher_hash, "e33ad33b3d25");
  assert.equal(structure?.extension_hash, "6b314db333b6");
});

test("decodes TLS 1.2 JA4 with no ALPN", () => {
  const structure = parseJa4Structure("t12d160700_8cdfa2d4673b_18dd7303c4a5");
  assert.equal(structure?.tls_version, "TLS 1.2");
  assert.equal(structure?.sni_mode, "Domain/SNI present");
  assert.equal(structure?.cipher_count, 16);
  assert.equal(structure?.extension_count, 7);
  assert.equal(structure?.alpn, "No ALPN advertised");
  assert.equal(structure?.is_valid, true);
  assert.ok(structure?.interpretation.includes("Low extension count."));
});

test("flags malformed JA4 hash sections without throwing", () => {
  const structure = parseJa4Structure("t12d160700_nothex_bad");
  assert.equal(structure?.is_valid, false);
  assert.ok(structure?.issues.length);
});
