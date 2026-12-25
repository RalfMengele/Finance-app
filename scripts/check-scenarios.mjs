// Finds spec scenarios that no test covers, and tests that name a scenario that no longer exists.
// A test names what it covers in a comment directly above it: "Scenario: <spec> / <scenario name>".
// Usage: node scripts/check-scenarios.mjs
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const TESTS = [
  ["backend/tests", /^test_.*\.py$/],
  ["e2e/tests", /\.spec\.ts$/],
  ["frontend/src", /\.test\.tsx?$/],
  ["scripts", /^check-setup\.mjs$/],
];
// Scenarios that are checked by hand, one per line: "- <spec> / <scenario name>: what to do".
const MANUAL = "openspec/manual-checks.md";

const MARKER = /^\s*(?:#|\/\/)\s*Scenario: (.+?)\s*$/;
const COMMENT = /^\s*(?:#|\/\/)/;
const STARTS_TEST = /^\s*(?:(?:async )?def test_|test\(|check\()/;

/** Requirement names with their scenarios. In a change, each one also has its section, such as ADDED. */
export function readSpec(text) {
  const requirements = [];
  let section = "";
  for (const line of text.split(/\r?\n/)) {
    let match;
    if ((match = line.match(/^## (.+?)\s*$/))) section = match[1].split(" ")[0];
    else if ((match = line.match(/^### Requirement: (.+?)\s*$/))) requirements.push({ section, name: match[1], scenarios: [] });
    else if ((match = line.match(/^#### Scenario: (.+?)\s*$/))) requirements.at(-1)?.scenarios.push(match[1]);
  }
  return requirements;
}

/** Applies a change to the requirements of a spec, as archiving the change would. */
export function applyChange(spec, change) {
  const result = new Map(spec.map((requirement) => [requirement.name, requirement]));
  for (const requirement of change) {
    if (requirement.section === "REMOVED") result.delete(requirement.name);
    else if (["ADDED", "MODIFIED"].includes(requirement.section)) result.set(requirement.name, requirement);
  }
  return [...result.values()];
}

/** The scenarios named above tests, and names that are not directly above a test that runs. */
export function readMarkers(text) {
  const covered = [];
  const misplaced = [];
  let waiting = [];
  let depth = 0;
  for (const line of text.split(/\r?\n/)) {
    const marker = line.match(MARKER);
    if (marker) waiting.push(marker[1]);
    else if (!waiting.length || (COMMENT.test(line) && !depth)) continue;
    else if (depth || /^\s*@pytest\.mark\.parametrize\(/.test(line)) {
      // A list of test cases may stand between the comment and its test.
      const code = line.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, "");
      depth += (code.match(/[([{]/g) ?? []).length - (code.match(/[)\]}]/g) ?? []).length;
    } else {
      (STARTS_TEST.test(line) ? covered : misplaced).push(...waiting);
      waiting = [];
    }
  }
  return { covered, misplaced: [...misplaced, ...waiting] };
}

export function checkScenarios(root) {
  const problems = [];
  const specs = new Map();
  const read = (path) => readFileSync(join(root, path), "utf8");
  const folders = (path) =>
    existsSync(join(root, path))
      ? readdirSync(join(root, path), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name)
      : [];

  for (const name of folders("openspec/specs")) specs.set(name, readSpec(read(`openspec/specs/${name}/spec.md`)));
  // Changes that are still being built count too.
  for (const change of folders("openspec/changes").filter((name) => name !== "archive")) {
    for (const name of folders(`openspec/changes/${change}/specs`)) {
      const delta = readSpec(read(`openspec/changes/${change}/specs/${name}/spec.md`));
      specs.set(name, applyChange(specs.get(name) ?? [], delta));
    }
  }

  const scenarios = new Set();
  for (const [spec, requirements] of specs) {
    for (const scenario of requirements.flatMap((requirement) => requirement.scenarios)) {
      const name = `${spec} / ${scenario}`;
      if (scenarios.has(name)) problems.push(`Two scenarios have the same name: ${name}`);
      scenarios.add(name);
    }
  }

  const covered = new Set();
  const cover = (name, place) => {
    if (scenarios.has(name)) covered.add(name);
    else problems.push(`${place} names a scenario that does not exist: ${name}`);
  };
  for (const [folder, pattern] of TESTS) {
    if (!existsSync(join(root, folder))) continue;
    for (const file of readdirSync(join(root, folder)).filter((file) => pattern.test(file))) {
      const markers = readMarkers(read(`${folder}/${file}`));
      for (const name of markers.covered) cover(name, `${folder}/${file}`);
      for (const name of markers.misplaced) problems.push(`${folder}/${file}: not directly above a test: ${name}`);
    }
  }
  let manual = 0;
  if (existsSync(join(root, MANUAL))) {
    for (const [, name] of read(MANUAL).matchAll(/^- ([^:\n]+): \S.*$/gm)) {
      cover(name, MANUAL);
      manual++;
    }
  }
  for (const name of scenarios) if (!covered.has(name)) problems.push(`No test: ${name}`);
  return { total: scenarios.size, manual, problems };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { total, manual, problems } = checkScenarios(fileURLToPath(new URL("..", import.meta.url)));
  for (const problem of problems) console.log(problem);
  if (!problems.length) console.log(`All ${total} scenarios are covered${manual ? `, ${manual} of them by hand` : ""}.`);
  process.exit(problems.length ? 1 : 0);
}
