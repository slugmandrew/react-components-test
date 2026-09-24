#!/usr/bin/env node
// @ts-check
/*
 * CANONICAL COPY: keep-server/build/scripts/testInventory.cjs. This file is duplicated byte-for-byte into
 * the `manage` and `react-components` repos; after changing it here, run
 * `node scripts/coverage-scripts.cjs sync` from the coverage-hub root.
 */
/**
 * Integration-test inventory generator.
 *
 * Coverage answers "how much code did the tests execute"; it says nothing about the integration and e2e
 * suites (Playwright, Scala REST/failsafe) that test behaviour rather than lines. This produces a small
 * side-channel `tests.json` — a raw passing-count per named suite — that the Coverage Hub renders alongside
 * coverage, WITHOUT touching the coverage streams contract or the "Avg coverage" rollup.
 *
 * Input is the JUnit XML those suites already emit (Playwright's junit reporter, failsafe TEST-*.xml). We
 * sum tests/failures/errors/skipped across each report's <testsuite> elements; passed = tests - failures -
 * errors - skipped.
 *
 * Config (build/testInventory.config.json, override with --config):
 *   { "suites": [ { "id": "playwright-e2e", "label": "Playwright e2e",
 *                   "reports": ["test-results/results.xml", "**\/TEST-*.xml"] } ] }
 * `reports` entries are resolved relative to --base (default: repo root); a "*"/"**" pattern is globbed,
 * anything else is a direct file path. A suite whose reports are all absent is omitted, so a partial run
 * (only some jobs produced XML) still writes a valid file.
 *
 * Usage:
 *   node testInventory.cjs [--config build/testInventory.config.json] [--base <dir>] \
 *     [--repo-root <dir>] [--build-id <id>] --out <tests.json>
 */
const fs = require("fs")
const path = require("path")
const { execSync } = require("child_process")

const args = process.argv.slice(2)
const getFlag = (name, fallback) => {
  const i = args.indexOf(`--${name}`)
  return i !== -1 && args[i + 1] ? args[i + 1] : fallback
}

const repoRootArg = getFlag("repo-root", "")
const repoRoot = path.resolve(repoRootArg || execSync("git rev-parse --show-toplevel").toString().trim())
const base = path.resolve(repoRoot, getFlag("base", "."))
const configPath = path.resolve(repoRoot, getFlag("config", "build/testInventory.config.json"))
const outPath = path.resolve(repoRoot, getFlag("out", "tests.json"))
const buildId = getFlag("build-id", "")

const toRel = (p) => path.relative(repoRoot, p).split(path.sep).join("/")

// ---- glob matching (self-contained; mirrors testBacklog.cjs) ---------------------------------------
const escapeRe = (s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&")
function globToRe(glob) {
  let re = ""
  for (let i = 0; i < glob.length; i++) {
    if (glob[i] === "*") {
      if (glob[i + 1] === "*") { re += ".*"; i++; if (glob[i + 1] === "/") i++ }
      else re += "[^/]*"
    } else re += escapeRe(glob[i])
  }
  return new RegExp("^" + re + "$")
}
function findReports(pattern) {
  if (!pattern.includes("*")) {
    const full = path.resolve(base, pattern)
    return fs.existsSync(full) && fs.statSync(full).isFile() ? [full] : []
  }
  const re = globToRe(pattern)
  const out = []
  const walk = (dir) => {
    let entries
    try { entries = fs.readdirSync(dir, { withFileTypes: true }) } catch { return }
    for (const entry of entries) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) walk(full)
      else if (re.test(path.relative(base, full).split(path.sep).join("/"))) out.push(full)
    }
  }
  if (fs.existsSync(base)) walk(base)
  return out
}

// ---- JUnit parsing ---------------------------------------------------------------------------------
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\b${name}="([^"]*)"`))
  return m ? parseInt(m[1], 10) || 0 : 0
}
/** Sum tests/failures/errors/skipped across each <testsuite> (not the <testsuites> aggregate root). */
function parseJUnit(file) {
  const xml = fs.readFileSync(file, "utf8")
  const totals = { tests: 0, failures: 0, errors: 0, skipped: 0 }
  // `<testsuite\s` matches the singular element only; `<testsuites ` fails the required whitespace after
  // "testsuite", so the aggregate root is never double-counted.
  const tags = xml.match(/<testsuite\s[^>]*>/g) || []
  for (const tag of tags) {
    totals.tests += attr(tag, "tests")
    totals.failures += attr(tag, "failures")
    totals.errors += attr(tag, "errors")
    totals.skipped += attr(tag, "skipped")
  }
  return totals
}

// ---- Build the inventory ---------------------------------------------------------------------------
if (!fs.existsSync(configPath)) {
  console.error(`No testInventory config at ${toRel(configPath)}; nothing to do.`)
  process.exit(0)
}
const config = JSON.parse(fs.readFileSync(configPath, "utf8"))
const suiteDefs = Array.isArray(config.suites) ? config.suites : []

const suites = []
for (const def of suiteDefs) {
  if (!def || typeof def.id !== "string" || typeof def.label !== "string") continue
  const patterns = Array.isArray(def.reports) ? def.reports : []
  const files = [...new Set(patterns.flatMap(findReports))]
  if (files.length === 0) {
    console.warn(`⚠  suite "${def.id}": no JUnit reports matched ${JSON.stringify(patterns)}; skipping.`)
    continue
  }
  const t = { tests: 0, failures: 0, errors: 0, skipped: 0 }
  for (const f of files) {
    const r = parseJUnit(f)
    t.tests += r.tests; t.failures += r.failures; t.errors += r.errors; t.skipped += r.skipped
  }
  const passed = Math.max(0, t.tests - t.failures - t.errors - t.skipped)
  suites.push({
    id: def.id,
    label: def.label,
    passed,
    failed: t.failures + t.errors,
    skipped: t.skipped,
    total: t.tests,
  })
  console.log(`${def.label}: ${passed} passed / ${t.tests} (from ${files.length} report${files.length === 1 ? "" : "s"})`)
}

// No suites parsed (e.g. a build failed before any test reports were produced) — do NOT write an output
// file. The pipelines guard the upload on the file's existence, so writing an empty inventory here would
// overwrite the last good <slug>/tests.json on the share and blank out the hub's counts. Leaving it
// unwritten preserves whatever was last published.
if (suites.length === 0) {
  console.warn(`No suites parsed — not writing ${toRel(outPath)}; the last published inventory is left untouched.`)
  process.exit(0)
}

const payload = { generated: new Date().toISOString(), suites }
if (buildId) payload.buildId = String(buildId)

fs.mkdirSync(path.dirname(outPath), { recursive: true })
fs.writeFileSync(outPath, JSON.stringify(payload, null, 2) + "\n")
console.log(`\nWrote ${suites.length} suite${suites.length === 1 ? "" : "s"} to ${toRel(outPath)}`)
