import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { checkCoverage, percent } from "./coverage.mjs";

const report = (lines, branches) => `SF:app/a.py\nLF:80\nLH:${lines}\nBRF:20\nBRH:${branches}\nend_of_record\n`;

test("lines and branches count together, over all files", () => {
  assert.equal(percent(report(70, 10)), 80);
  assert.equal(percent(report(70, 10) + report(80, 20)), 90);
  assert.equal(percent(""), 0);
});

test("the limit applies to each part, and a missing report fails", () => {
  const root = mkdtempSync(join(tmpdir(), "coverage-"));
  try {
    mkdirSync(join(root, "coverage"));
    writeFileSync(join(root, "coverage/backend.lcov"), report(70, 10));
    writeFileSync(join(root, "coverage/backend.xml"), "<source>/srv/app</source>");
    assert.deepEqual(checkCoverage(root, ["backend"]), { ok: true, lines: ["backend: 80.0%, at least 80% needed"] });
    assert.match(readFileSync(join(root, "coverage/backend.lcov"), "utf8"), /^SF:backend\/app\/a\.py$/m);
    assert.equal(readFileSync(join(root, "coverage/backend.xml"), "utf8"), `<source>${join(root, "backend", "app")}</source>`);
    assert.equal(checkCoverage(root, ["backend", "frontend"]).ok, false);
    writeFileSync(join(root, "coverage/frontend.lcov"), report(69, 10));
    assert.deepEqual(checkCoverage(root, ["frontend"]), { ok: false, lines: ["frontend: 79.0%, at least 80% needed"] });
  } finally {
    rmSync(root, { recursive: true });
  }
});
