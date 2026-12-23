// Builds a throwaway copy of the app and runs all tests in it, at the same time.
// Usage: node scripts/test.mjs [pytest] [vitest] [playwright]
import { spawn } from "node:child_process";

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
let failed = false;
try {
  for (const step of steps) {
    const { code, output } = await compose(...step);
    if (code) throw new Error(output);
  }
  await Promise.all(
    suites.map(async (suite) => {
      const { code, output } = await compose("run", "--rm", "--no-deps", suite);
      failed ||= code !== 0;
      console.log(`\n=== ${suite}: ${code ? "FAILED" : "passed"} ===\n${output.trim()}`);
    }),
  );
  if (failed) console.log((await compose("logs", "--no-color", "backend", "frontend")).output);
} catch (error) {
  failed = true;
  console.error(error.message);
} finally {
  await compose("down", "-v");
}
process.exit(failed ? 1 : 0);
