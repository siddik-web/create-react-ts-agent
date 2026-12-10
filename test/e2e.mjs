// Slow end-to-end check: scaffold, install, then lint/typecheck/test/build the generated project.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const cli = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "setup-react-ts-agent.js");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "crta-e2e-"));
const app = path.join(dir, "app");

const run = (cmd, args, cwd) => {
  console.log(`\n$ ${cmd} ${args.join(" ")}`);
  const r = spawnSync(cmd, args, { cwd, stdio: "inherit" });
  if (r.status !== 0) {
    console.error(`FAILED: ${cmd} ${args.join(" ")}`);
    // Surface npm's own debug log: CI output alone often hides the real cause.
    const logDir = path.join(os.homedir(), ".npm", "_logs");
    if (fs.existsSync(logDir)) {
      const newest = fs.readdirSync(logDir).sort().pop();
      if (newest) console.error(fs.readFileSync(path.join(logDir, newest), "utf8").split("\n").slice(-60).join("\n"));
    }
    process.exit(r.status ?? 1);
  }
};

run(process.execPath, [cli, "app"], dir);
run("npm", ["install", "--no-audit", "--no-fund"], app);
for (const script of ["lint", "typecheck", "format:check", "test", "build"]) run("npm", ["run", script], app);
console.log("\n✅ e2e passed");
