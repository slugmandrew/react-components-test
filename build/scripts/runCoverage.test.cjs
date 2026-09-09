const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { prepare, runProject, runAll, backlogReady } = require("./runCoverage.cjs");

function workspace(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "component-coverage-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, "build"));
  fs.copyFileSync(path.join(__dirname, "../coverage-streams.json"), path.join(root, "build/coverage-streams.json"));
  return root;
}

test("a failed direct suite still runs Storybook and fails the overall command", t => {
  const root = workspace(t);
  const calls = [];
  const code = runAll({ root, execute: args => {
    calls.push(args);
    return { status: args.includes("--project=unit") ? 1 : 0 };
  }});
  assert.equal(code, 1);
  assert.equal(calls.length, 2);
  const config = prepare(root);
  assert.equal(config.streams.find(s => s.id === "direct-v1").status, "failed");
  assert.equal(config.streams.find(s => s.id === "storybook-v1").status, "complete");
  for (const args of calls) assert.ok(!args.some(arg => arg.startsWith("--coverage.include")), "both use shared source scope");
});

test("missing status is failed and stale report files are removed before a run", t => {
  const root = workspace(t);
  assert.ok(prepare(root).streams.every(s => s.status === "failed"));
  const report = path.join(root, "coverage-unit");
  fs.mkdirSync(report);
  fs.writeFileSync(path.join(report, "coverage-summary.json"), "stale");
  assert.equal(runProject("unit", { root, execute: () => {
    assert.equal(fs.existsSync(report), false);
    assert.equal(JSON.parse(fs.readFileSync(path.join(root, ".coverage-results/unit.json"))).status, "failed");
    return { status: null, signal: "SIGTERM" };
  }}), 1);
  assert.equal(prepare(root).streams[0].status, "failed");
});

test("stream status follows the stream ID even if configuration order changes", t => {
  const root = workspace(t);
  const file = path.join(root, "build/coverage-streams.json");
  const config = JSON.parse(fs.readFileSync(file)); config.streams.reverse();
  fs.writeFileSync(file, JSON.stringify(config));
  assert.equal(runProject("unit", {root, execute: () => ({status:0})}), 0);
  assert.equal(prepare(root).streams.find(s => s.id === "direct-v1").status, "complete");
  assert.equal(prepare(root).streams.find(s => s.id === "storybook-v1").status, "failed");
});

test("pipeline publishes named reports and ranks only successful direct coverage", () => {
  const pipeline = fs.readFileSync(path.join(__dirname, "../../pipelines/test.yaml"), "utf8");
  assert.match(pipeline, /--streams .*\.coverage-results\/streams\.json/);
  assert.doesNotMatch(pipeline, /--frontend-cov|coverage-components|test:coverage:publish/);
  assert.match(pipeline, /--coverage-summary .*coverage-unit\/coverage-summary\.json/);
  assert.match(pipeline, /No successful direct coverage; skipping backlog/);
  assert.match(pipeline, /coverage-unit\/cobertura-coverage\.xml/);
  assert.match(pipeline, /script: yarn test:coverage:storybook\s+displayName: [^\n]+\s+condition: succeededOrFailed\(\)/);
});


test("backlog requires both a successful run and a readable coverage summary", t => {
  const root = workspace(t);
  runProject("unit", { root, execute: () => ({status:0}) });
  assert.equal(backlogReady(root), false);
  fs.mkdirSync(path.join(root, "coverage-unit"));
  fs.writeFileSync(path.join(root, "coverage-unit/coverage-summary.json"), JSON.stringify({total:{lines:{pct:93}}}));
  assert.equal(backlogReady(root), true);
  fs.writeFileSync(path.join(root, ".coverage-results/unit.json"), JSON.stringify({status:"failed"}));
  assert.equal(backlogReady(root), false);
});
