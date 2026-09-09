#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "../..");
const STREAM_PROJECTS = { "direct-v1": "unit", "storybook-v1": "storybook" };
const PROJECTS = Object.values(STREAM_PROJECTS);
const outputDirectory = (project) => project === "unit" ? "coverage-unit" : "coverage-storybook";

function prepare(root = ROOT) {
  const config = JSON.parse(fs.readFileSync(path.join(root, "build/coverage-streams.json"), "utf8"));
  config.streams = config.streams.map(stream => {
    const project = STREAM_PROJECTS[stream.id];
    if (!project) throw new Error(`Unknown coverage stream: ${stream.id}`);
    let status = "failed";
    try {
      const result = JSON.parse(fs.readFileSync(path.join(root, ".coverage-results", `${project}.json`), "utf8"));
      if (result.status === "complete") status = "complete";
    } catch { /* A skipped or interrupted run must not be reported as successful. */ }
    return { ...stream, directory: path.resolve(root, "build", stream.directory), status };
  });
  fs.mkdirSync(path.join(root, ".coverage-results"), { recursive: true });
  fs.writeFileSync(path.join(root, ".coverage-results/streams.json"), JSON.stringify(config, null, 2) + "\n");
  return config;
}

function runProject(project, { root = ROOT, execute } = {}) {
  if (!PROJECTS.includes(project)) throw new Error(`Unknown coverage project: ${project}`);
  const output = path.join(root, outputDirectory(project));
  const statusFile = path.join(root, ".coverage-results", `${project}.json`);
  fs.mkdirSync(path.dirname(statusFile), { recursive: true });
  fs.writeFileSync(statusFile, JSON.stringify({ status: "failed" }));
  fs.rmSync(output, { recursive: true, force: true });
  let code = 1;
  try {
    const args = ["run", `--project=${project}`, "--coverage", `--coverage.reportsDirectory=${outputDirectory(project)}`];
    const result = execute ? execute(args) : spawnSync(process.execPath,
      [path.join(path.dirname(require.resolve("vitest/package.json")), "vitest.mjs"), ...args],
      { cwd: root, stdio: "inherit" });
    if (result.error) console.error(result.error.message);
    code = result.status === 0 && !result.error ? 0 : 1;
  } catch (error) { console.error(error.message); }
  fs.writeFileSync(statusFile, JSON.stringify({ status: code === 0 ? "complete" : "failed" }));
  prepare(root);
  return code;
}

function runAll(options = {}) {
  const root = options.root || ROOT;
  fs.rmSync(path.join(root, ".coverage-results"), { recursive: true, force: true });
  // Deliberately evaluate both runs: failure in one suite must not suppress the other.
  const results = PROJECTS.map(project => runProject(project, options));
  return results.some(code => code !== 0) ? 1 : 0;
}

function backlogReady(root = ROOT) {
  try {
    const result = JSON.parse(fs.readFileSync(path.join(root, ".coverage-results/unit.json"), "utf8"));
    const summary = JSON.parse(fs.readFileSync(path.join(root, "coverage-unit/coverage-summary.json"), "utf8"));
    return result.status === "complete" && Number.isFinite(summary.total.lines.pct);
  } catch { return false; }
}

if (require.main === module) {
  const command = process.argv[2];
  if (command === "backlog-ready") process.exitCode = backlogReady() ? 0 : 1;
  else if (command === "prepare") prepare();
  else if (command === "all") process.exitCode = runAll();
  else if (PROJECTS.includes(command)) process.exitCode = runProject(command);
  else { console.error("Usage: node build/scripts/runCoverage.cjs unit|storybook|all|prepare|backlog-ready"); process.exitCode = 2; }
}
module.exports = { prepare, runProject, runAll, backlogReady };
