// Checks the real container setup under another name and port, with invented data:
// no way out to the internet, reachable only from this PC, and data that survives a rebuild.
// Usage: node scripts/check-setup.mjs
import { execFile } from "node:child_process";
import { readFileSync } from "node:fs";
import { networkInterfaces } from "node:os";
import { promisify } from "node:util";

const run = promisify(execFile);
const PORT = "8421";
const app = `http://localhost:${PORT}`;
const compose = (...args) =>
  run("docker", ["compose", "-p", "finance-app-check", ...args], { env: { ...process.env, APP_PORT: PORT } });
let failed = false;
const check = (name, ok, detail = "") => {
  failed ||= !ok;
  console.log(ok ? "ok    " : "FAILED", name, detail);
};
const fails = (promise) => promise.then(() => false, () => true);
const count = async () => (await (await fetch(`${app}/api/transactions`)).json()).stored;

async function waitForApp() {
  for (let i = 0; i < 60; i++) {
    if (await fetch(`${app}/api/health`).then((r) => r.ok, () => false)) return;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error("The app did not start.");
}

// Success means that the container reached the outside. The first target is inside this PC's
// Docker setup and must work, which proves that the probe itself does.
const python = (host, port) =>
  compose("exec", "-T", "backend", "python", "-c", `import socket; socket.create_connection(("${host}", ${port}), 4)`);
const netcat = (service) => (host, port) =>
  compose("exec", "-T", service, "sh", "-c", `nc -z -w 4 ${host} ${port}`);

try {
  await compose("up", "-d", "--build");
  await waitForApp();

  const probes = { backend: [python, "db", 5432], db: [netcat("db"), "backend", 8000], frontend: [netcat("frontend"), "backend", 8000] };
  await Promise.all(
    Object.entries(probes).map(async ([service, [probe, ...inside]]) => {
      check(`${service}: probe works inside the app`, !(await fails(probe(...inside))));
      // Scenario: local-hosting / Container tries to connect out
      check(`${service}: cannot reach an internet address`, await fails(probe("1.1.1.1", 443)));
      check(`${service}: cannot reach an internet name`, await fails(probe("example.com", 443)));
    }),
  );

  const { stdout: users } = await compose("exec", "-T", "frontend", "ps", "-o", "user,args");
  check("web server runs without administrator rights", /^nginx\s+nginx: master/m.test(users));

  const { stdout } = await run("docker", ["ps", "--filter", "label=com.docker.compose.project=finance-app-check", "--format", "{{.Ports}}"]);
  const published = stdout.match(/\S+->/g) ?? [];
  check("only the frontend is published, on 127.0.0.1", published.join() === `127.0.0.1:${PORT}->`, published.join());
  const addresses = Object.values(networkInterfaces()).flat().filter((a) => a.family === "IPv4" && !a.internal);
  for (const { address } of addresses) {
    // Scenario: local-hosting / Another device on the home network
    check(`not reachable at ${address}`, await fails(fetch(`http://${address}:${PORT}/`, { signal: AbortSignal.timeout(3000) })));
  }

  const body = new FormData();
  body.append("file", new Blob([readFileSync("backend/tests/fixtures/export.csv")]), "export.csv");
  await fetch(`${app}/api/imports`, { method: "POST", body });
  check("import works", (await count()) === 20);

  await compose("down");
  await compose("build", "--no-cache", "backend");
  await compose("up", "-d");
  await waitForApp();
  // Scenario: local-hosting / Rebuild after an import
  check("data survives stop, rebuild and start", (await count()) === 20);
} catch (error) {
  failed = true;
  console.error(error.stderr || error);
} finally {
  await compose("down", "-v");
}
process.exit(failed ? 1 : 0);
