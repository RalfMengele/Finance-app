// Reads the coverage reports of the test run, points them at the files in this repository, and applies the limit.
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** Percent of lines and branches that the tests must run, for the backend and the frontend each. */
export const LIMIT = 80;

/** Lines and branches together, which is how SonarQube counts too. */
export function percent(lcov) {
  const sum = (...keys) =>
    [...lcov.matchAll(/^(LF|LH|BRF|BRH):(\d+)/gm)].reduce((total, [, key, n]) => total + (keys.includes(key) ? Number(n) : 0), 0);
  const all = sum("LF", "BRF");
  return all ? (100 * sum("LH", "BRH")) / all : 0;
}

/** Returns one line of text per part and whether all of them reach the limit. */
export function checkCoverage(root, parts) {
  const folder = join(root, "coverage");
  // The containers write as administrator, so on Linux the files are replaced, not changed.
  const replace = (path, change) => {
    const text = change(readFileSync(path, "utf8"));
    rmSync(path);
    writeFileSync(path, text);
    return text;
  };
  let ok = true;
  const lines = parts.map((part) => {
    const path = join(folder, `${part}.lcov`);
    if (!existsSync(path)) {
      ok = false;
      return `${part}: no report`;
    }
    const found = percent(replace(path, (text) => text.replace(/^SF:(?!backend\/|frontend\/)/gm, `SF:${part}/`)));
    ok &&= found >= LIMIT;
    // Rounded down, so that 79.96% does not look like 80%.
    return `${part}: ${(Math.floor(found * 10) / 10).toFixed(1)}%, at least ${LIMIT}% needed`;
  });
  const xml = join(folder, "backend.xml");
  if (parts.includes("backend") && existsSync(xml)) {
    replace(xml, (text) => text.replace(/<source>.*<\/source>/, () => `<source>${join(root, "backend", "app")}</source>`));
  }
  return { ok, lines };
}
