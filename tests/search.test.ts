import test from "node:test";
import assert from "node:assert/strict";
import { fieldMatchesSearch } from "../lib/search.ts";

test("search matches compact terms with spaces", () => {
  assert.equal(fieldMatchesSearch("GoLang webhooks", "go lang"), true);
  assert.equal(fieldMatchesSearch("GoLang webhooks", "golang"), true);
  assert.equal(fieldMatchesSearch("t13d1412h2_e33ad33b3d25_6b314db333b6", "t13d1412h2 e33ad33b3d25"), true);
});

test("search rejects unrelated terms", () => {
  assert.equal(fieldMatchesSearch("Chromium Browser", "go lang"), false);
});
