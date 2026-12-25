import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { checkScenarios, readMarkers } from "./check-scenarios.mjs";

const spec = (...requirements) =>
  requirements.map(([name, ...scenarios]) => [`### Requirement: ${name}`, ...scenarios.map((s) => `#### Scenario: ${s}`)].join("\n")).join("\n");

function check(files) {
  const root = mkdtempSync(join(tmpdir(), "scenarios-"));
  try {
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), text);
    }
    return checkScenarios(root).problems;
  } finally {
    rmSync(root, { recursive: true });
  }
}

test("a scenario needs a test, and a test needs an existing scenario", () => {
  const files = { "openspec/specs/shop/spec.md": spec(["Buy", "Pay", "Pay later"]) };
  assert.deepEqual(check(files), ["No test: shop / Pay", "No test: shop / Pay later"]);
  files["backend/tests/test_shop.py"] = "# Scenario: shop / Pay\n# Scenario: shop / Steal\ndef test_pay():\n    pass\n";
  assert.deepEqual(check(files), [
    "backend/tests/test_shop.py names a scenario that does not exist: shop / Steal",
    "No test: shop / Pay later",
  ]);
  files["openspec/manual-checks.md"] = "- shop / Pay later: wait a month and look at the bill\n";
  files["backend/tests/test_shop.py"] = "# Scenario: shop / Pay\ndef test_pay():\n    pass\n";
  assert.deepEqual(check(files), []);
});

test("a change being built counts as if it were finished", () => {
  const files = {
    "openspec/specs/shop/spec.md": spec(["Buy", "Pay"], ["Return", "Refund"]),
    "openspec/changes/new/specs/shop/spec.md":
      "## MODIFIED Requirements\n" + spec(["Buy", "Pay by card"]) + "\n## REMOVED Requirements\n" + spec(["Return"]),
    "openspec/changes/archive/old/specs/shop/spec.md": "## ADDED Requirements\n" + spec(["Old", "Forgotten"]),
  };
  assert.deepEqual(check(files), ["No test: shop / Pay by card"]);
});

test("a name counts only directly above a test that runs", () => {
  const python = '# Scenario: a / 1\n@pytest.mark.parametrize("x", [\n    ("(", 1),\n    # a comment\n])\ndef test_a(x):\n    pass\n';
  assert.deepEqual(readMarkers(python), { covered: ["a / 1"], misplaced: [] });
  const script = '// Scenario: a / 1\n// Scenario: a / 2\ntest("x", () => {});\n// Scenario: a / 3\ntest.skip("y", () => {});\n// Scenario: a / 4';
  assert.deepEqual(readMarkers(script), { covered: ["a / 1", "a / 2"], misplaced: ["a / 3", "a / 4"] });
  assert.deepEqual(readMarkers("# Scenario: a / 1\n@pytest.mark.skip\ndef test_a():\n").misplaced, ["a / 1"]);
});
