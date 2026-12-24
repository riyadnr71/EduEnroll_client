import test from "node:test";
import assert from "node:assert/strict";
import { safeInternalPath } from "../src/utils/safeRedirect.mjs";

test("allows an internal path with query and hash", () => {
  assert.equal(
    safeInternalPath("/courses/js?tab=learn#start"),
    "/courses/js?tab=learn#start",
  );
});

test("rejects external and ambiguous redirects", () => {
  for (const value of [
    "https://attacker.example",
    "//attacker.example",
    "javascript:alert(1)",
    "/\\attacker.example",
  ]) {
    assert.equal(safeInternalPath(value), null);
  }
});

test("rejects non-string values and control characters", () => {
  assert.equal(safeInternalPath(null), null);
  assert.equal(safeInternalPath(1), null);
  assert.equal(safeInternalPath("/courses\nnext"), null);
});
