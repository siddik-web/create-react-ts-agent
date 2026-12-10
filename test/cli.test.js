"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { scaffold, parseArgs, isValidPackageName, toPackageName, CliError } = require("../setup-react-ts-agent.js");

const CLI = path.join(__dirname, "..", "setup-react-ts-agent.js");
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "crta-"));

test("scaffolds all expected files and renames _gitignore", () => {
  const cwd = tmp();
  const { baseDir, files } = scaffold({ target: "my-app", cwd });
  for (const f of ["index.html", "soul.md", "system.md", ".gitignore", "src/main.tsx", "eslint.config.js"]) {
    assert.ok(fs.existsSync(path.join(baseDir, f)), `missing ${f}`);
  }
  assert.ok(!files.includes("_gitignore"));
});

test("substitutes project name in templated files only", () => {
  const cwd = tmp();
  const { baseDir } = scaffold({ target: "my-app", cwd });
  assert.equal(JSON.parse(fs.readFileSync(path.join(baseDir, "package.json"), "utf8")).name, "my-app");
  assert.match(fs.readFileSync(path.join(baseDir, "index.html"), "utf8"), /<title>my-app<\/title>/);
  assert.ok(!fs.readFileSync(path.join(baseDir, "README.md"), "utf8").includes("{{"));
});

test("sanitizes directory names that are not valid package names", () => {
  const cwd = tmp();
  const { name } = scaffold({ target: "My Cool App", cwd });
  assert.equal(name, "my-cool-app");
  assert.equal(toPackageName("  "), "");
});

test("refuses to overwrite without --force, overwrites with it", () => {
  const cwd = tmp();
  const { baseDir } = scaffold({ target: "app", cwd });
  fs.writeFileSync(path.join(baseDir, "soul.md"), "custom");
  assert.throws(() => scaffold({ target: "app", cwd }), CliError);
  assert.equal(fs.readFileSync(path.join(baseDir, "soul.md"), "utf8"), "custom");
  scaffold({ target: "app", cwd, force: true });
  assert.notEqual(fs.readFileSync(path.join(baseDir, "soul.md"), "utf8"), "custom");
});

test("does not touch unrelated files in an existing directory", () => {
  const cwd = tmp();
  fs.mkdirSync(path.join(cwd, "app"));
  fs.writeFileSync(path.join(cwd, "app", "keep.txt"), "x");
  scaffold({ target: "app", cwd });
  assert.equal(fs.readFileSync(path.join(cwd, "app", "keep.txt"), "utf8"), "x");
});

test("dry run writes nothing", () => {
  const cwd = tmp();
  const { files } = scaffold({ target: "app", cwd, dryRun: true });
  assert.ok(files.length > 10);
  assert.ok(!fs.existsSync(path.join(cwd, "app")));
});

test("errors when target is a file", () => {
  const cwd = tmp();
  fs.writeFileSync(path.join(cwd, "app"), "");
  assert.throws(() => scaffold({ target: "app", cwd }), /not a directory/);
});

test("argument parsing", () => {
  assert.deepEqual(parseArgs([]).target, "react-ts-agent");
  assert.equal(parseArgs(["x", "--force"]).opts.force, true);
  assert.throws(() => parseArgs(["--nope"]), /Unknown option/);
  assert.throws(() => parseArgs(["a", "b"]), /at most one/);
});

test("package name validation", () => {
  assert.ok(isValidPackageName("ok-name"));
  assert.ok(!isValidPackageName("Bad Name"));
  assert.ok(!isValidPackageName(""));
});

test("CLI: --help, --version, bad option exit codes", () => {
  const run = (...a) => spawnSync(process.execPath, [CLI, ...a], { encoding: "utf8" });
  assert.equal(run("--help").status, 0);
  assert.match(run("--version").stdout, /^\d+\.\d+\.\d+/);
  const bad = run("--bogus");
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /Unknown option/);
});
