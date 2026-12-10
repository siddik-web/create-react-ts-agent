#!/usr/bin/env node
"use strict";

/**
 * create-react-ts-agent
 *
 * Scaffolds a React + TypeScript (Vite) project with an AI "Senior Engineer"
 * agent configuration (soul.md, Agent.md, system.md, review.md, refactor.md).
 *
 * Zero runtime dependencies. Templates live in ./template.
 */

const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const pkg = require("./package.json");

const TEMPLATE_DIR = path.join(__dirname, "template");
const DEFAULT_NAME = "react-ts-agent";
const MIN_NODE = [22, 12];

// Files that npm would mangle or drop when published are stored under an alias.
const RENAMES = { _gitignore: ".gitignore" };
// Only these files get {{name}} substituted (keeps binary-safe copying for the rest).
const TEMPLATED = new Set(["package.json", "index.html", "README.md"]);

const HELP = `
${pkg.name} v${pkg.version}

Usage:
  npx ${pkg.name} [project-name] [options]

Arguments:
  project-name        Directory to create (default: "${DEFAULT_NAME}").
                      Use "." to scaffold into the current directory.

Options:
  -f, --force         Overwrite files that already exist
      --install       Run the package manager's install after scaffolding
      --dry-run       Print what would be written without touching the disk
  -h, --help          Show this help
  -v, --version       Show the version
`;

class CliError extends Error {}

function parseArgs(argv) {
  const opts = { force: false, install: false, dryRun: false, help: false, version: false };
  const positional = [];
  for (const arg of argv) {
    switch (arg) {
      case "-f":
      case "--force":
        opts.force = true;
        break;
      case "--install":
        opts.install = true;
        break;
      case "--dry-run":
        opts.dryRun = true;
        break;
      case "-h":
      case "--help":
        opts.help = true;
        break;
      case "-v":
      case "--version":
        opts.version = true;
        break;
      default:
        if (arg.startsWith("-") && arg !== "-") throw new CliError(`Unknown option: ${arg}`);
        positional.push(arg);
    }
  }
  if (positional.length > 1) {
    throw new CliError(`Expected at most one project name, got: ${positional.join(" ")}`);
  }
  return { opts, target: positional[0] ?? DEFAULT_NAME };
}

function assertNodeVersion() {
  const [major, minor] = process.versions.node.split(".").map(Number);
  if (major < MIN_NODE[0] || (major === MIN_NODE[0] && minor < MIN_NODE[1])) {
    throw new CliError(
      `Node.js >= ${MIN_NODE.join(".")} is required (found ${process.versions.node}).`,
    );
  }
}

/** Valid npm package name (unscoped), per npm's rules for new packages. */
function isValidPackageName(name) {
  return /^(?:@[a-z0-9-*~][a-z0-9-*._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/.test(name) && name.length <= 214;
}

function toPackageName(dirName) {
  return dirName
    .toLowerCase()
    .replace(/[^a-z0-9-~._]+/g, "-")
    .replace(/^[-._]+|-+$/g, "");
}

/** Recursively list template files as POSIX-style relative paths. */
function listTemplateFiles(dir = TEMPLATE_DIR, rel = "") {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const entryRel = rel ? `${rel}/${entry.name}` : entry.name;
    if (entry.isDirectory()) out.push(...listTemplateFiles(path.join(dir, entry.name), entryRel));
    else if (entry.isFile()) out.push(entryRel);
  }
  return out.sort();
}

function destName(rel) {
  const parts = rel.split("/");
  const last = parts.pop();
  return [...parts, RENAMES[last] ?? last].join("/");
}

function render(rel, content, vars) {
  if (!TEMPLATED.has(rel)) return content;
  return content.replace(/\{\{(\w+)\}\}/g, (match, key) =>
    Object.hasOwn(vars, key) ? vars[key] : match,
  );
}

function detectPackageManager() {
  const ua = process.env.npm_config_user_agent ?? "";
  for (const pm of ["pnpm", "yarn", "bun"]) if (ua.startsWith(pm)) return pm;
  return "npm";
}

/**
 * Scaffold the project. Returns the list of files written (or that would be).
 * Throws CliError rather than exiting so it can be unit-tested.
 */
function scaffold({ target, cwd = process.cwd(), force = false, dryRun = false }) {
  if (!target || target.includes("\0")) throw new CliError("Invalid project name.");

  const baseDir = path.resolve(cwd, target);
  const dirName = path.basename(baseDir);
  const name = isValidPackageName(dirName) ? dirName : toPackageName(dirName);
  if (!name || !isValidPackageName(name)) {
    throw new CliError(`Cannot derive a valid package name from "${dirName}".`);
  }

  if (fs.existsSync(baseDir) && !fs.statSync(baseDir).isDirectory()) {
    throw new CliError(`${baseDir} exists and is not a directory.`);
  }

  const vars = { name };
  const plan = listTemplateFiles().map((rel) => ({
    rel: destName(rel),
    src: path.join(TEMPLATE_DIR, ...rel.split("/")),
    srcRel: rel,
  }));

  const conflicts = plan.filter((f) => fs.existsSync(path.join(baseDir, f.rel)));
  if (conflicts.length > 0 && !force) {
    const list = conflicts.map((f) => `  - ${f.rel}`).join("\n");
    throw new CliError(
      `Refusing to overwrite existing files in ${baseDir}:\n${list}\nRe-run with --force to overwrite.`,
    );
  }

  if (!dryRun) {
    for (const file of plan) {
      const dest = path.join(baseDir, file.rel);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      const content = render(file.srcRel, fs.readFileSync(file.src, "utf8"), vars);
      fs.writeFileSync(dest, content, "utf8");
    }
  }

  return { baseDir, name, files: plan.map((f) => f.rel) };
}

function main(argv) {
  const { opts, target } = parseArgs(argv);
  if (opts.help) return console.log(HELP);
  if (opts.version) return console.log(pkg.version);

  assertNodeVersion();

  const { baseDir, name, files } = scaffold({
    target,
    force: opts.force,
    dryRun: opts.dryRun,
  });

  if (opts.dryRun) {
    console.log(`Dry run: would create ${files.length} files in ${baseDir}:`);
    for (const f of files) console.log(`  ${f}`);
    return;
  }

  const pm = detectPackageManager();
  const rel = path.relative(process.cwd(), baseDir) || ".";
  console.log(`✅ ${name} created at ${baseDir} (${files.length} files)`);

  if (opts.install) {
    console.log(`\nInstalling dependencies with ${pm}...`);
    const res = spawnSync(pm, ["install"], {
      cwd: baseDir,
      stdio: "inherit",
      shell: process.platform === "win32",
    });
    if (res.error || res.status !== 0) {
      throw new CliError(`"${pm} install" failed. Run it manually in ${baseDir}.`);
    }
  }

  const run = pm === "npm" ? "npm run" : pm;
  console.log("\nNext steps:");
  if (rel !== ".") console.log(`  cd ${rel}`);
  if (!opts.install) console.log(`  ${pm} install`);
  console.log(`  ${run} dev`);
}

module.exports = { scaffold, parseArgs, isValidPackageName, toPackageName, CliError };

if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch (err) {
    if (err instanceof CliError) {
      console.error(`✖ ${err.message}`);
      process.exitCode = 1;
    } else {
      console.error(err);
      process.exitCode = 2;
    }
  }
}
