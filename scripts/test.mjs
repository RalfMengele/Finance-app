// Checks that every scenario in the specs has a test, then builds a throwaway copy of the app
// and runs all tests in it, at the same time.
// Usage: node scripts/test.mjs [pytest] [vitest] [playwright]
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { checkScenarios } from "./check-scenarios.mjs";
import { checkCoverage } from "./coverage.mjs";

const suites = process.argv.slice(2).length ? process.argv.slice(2) : ["pytest", "vitest", "playwright"];
const compose = (...args) =>
  new Promise((resolve) => {
    const child = spawn("docker", ["compose", "-f", "compose.test.yaml", ...args], { stdio: ["ignore", "pipe", "pipe"] });
    let output = "";
    child.stdout.on("data", (data) => (output += data));
    child.stderr.on("data", (data) => (output += data));
    child.on("close", (code) => resolve({ code, output }));
  });

const services = suites.includes("playwright") ? ["db", "backend", "frontend"] : suites.includes("pytest") ? ["db"] : [];
const steps = [["build", ...new Set([...services.filter((s) => s !== "db"), ...suites])]];
if (services.length) steps.push(["up", "-d", "--wait", ...services]);
const { problems } = checkScenarios(".");
let failed = problems.length > 0;
console.log(`=== scenarios: ${failed ? "FAILED" : "all have a test"} ===\n${problems.join("\n")}`);
rmSync("coverage", { recursive: true, force: true });
mkdirSync("coverage");
try {
  for (const step of steps) {
    const { code, output } = await compose(...step);
    if (code) throw new Error(output);
  }
  const own = spawnSync(process.execPath, ["--test", "scripts/check-scenarios.test.mjs", "scripts/coverage.test.mjs"], { encoding: "utf8" });
  if (own.status) {
    failed = true;
    console.log(own.stdout + own.stderr);
  }
  await Promise.all(
    suites.map(async (suite) => {
      const { code, output } = await compose("run", "--rm", "--no-deps", suite);
      failed ||= code !== 0;
      console.log(`\n=== ${suite}: ${code ? "FAILED" : "passed"} ===\n${output.trim()}`);
    }),
  );
  const parts = Object.entries({ pytest: "backend", playwright: "frontend" }).flatMap(([suite, part]) => (suites.includes(suite) ? [part] : []));
  const coverage = checkCoverage(process.cwd(), parts);
  failed ||= !coverage.ok;
  if (parts.length) console.log(`\n=== coverage: ${coverage.ok ? "passed" : "FAILED"} ===\n${coverage.lines.join("\n")}`);
  if (failed) console.log((await compose("logs", "--no-color", "backend", "frontend")).output);
} catch (error) {
  failed = true;
  console.error(error.message);
} finally {
  await compose("down", "-v");
}
process.exit(failed ? 1 : 0);
