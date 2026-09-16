#!/usr/bin/env node
// @ts-check
/*
 * CANONICAL COPY: keep-server/build/scripts/testBacklog.cjs. This file is duplicated byte-for-byte into
 * the `manage` and `react-components` repos; after changing it here, run
 * `node scripts/coverage-scripts.cjs sync` from the coverage-hub root. (See the "Rolling this out to
 * the other repos" note in build/code-coverage-report-hosting.md.)
 */
/**
 * Test backlog generator.
 *
 * Produces an objective, ranked "what to test next" list so a mixed dev/QA team never has to guess or
 * argue about priorities, and feeds the Coverage Hub's "What to test next" panel.
 *
 * Priority = (how untested a file is) x (how often it changes). Frequently changed, poorly covered
 * files are where regressions actually happen, so they float to the top. Files that are cheap to test
 * AND valuable (uncovered utils and api clients) are flagged as quick wins.
 *
 * Portable across the three frontends: pass --src / --coverage-summary so it works whether `src/` is at
 * the repo root (manage, react-components) or nested (keep-server: production/web/web-react/src). Layer
 * and exclusion rules are evaluated on the path *relative to* --src, so they don't care where src lives.
 *
 * Inputs:
 *   - a Vitest coverage-summary.json (produced by the coverage run)
 *   - git history (churn over the last N months)
 *
 * When Vitest runs from a copied source tree (e.g. Maven copies src/main/react into target/sources and
 * runs there), the coverage-summary keys point at that copied tree while we enumerate/churn the original
 * --src tree, so a repo-relative join misses and every file reads 0%. Pass --coverage-src to name the src
 * root the coverage keys are rooted at; keys are re-anchored onto --src before joining. Omit it (or set it
 * equal to --src) when Vitest runs in place (manage, react-components) and nothing is re-anchored.
 *
 * Usage:
 *   node testBacklog.cjs \
 *     [--src src] [--coverage-summary coverage/coverage-summary.json] [--coverage-src <dir>] \
 *     [--repo-root <dir>] [--top 40] [--months 12] \
 *     [--config build/testBacklog.config.json]  # per-repo include/exclude (see below) \
 *     [--out <test-backlog.md>] [--json-out <backlog.json>] [--json]
 *
 * Writes a markdown table + a backlog.json (for the hub) next to the coverage summary by default, and
 * prints a ranked summary to stdout. `--json` prints the machine-readable rows to stdout instead.
 */
const fs = require("fs")
const path = require("path")
const { execSync } = require("child_process")

const args = process.argv.slice(2)
const getFlag = (name, fallback) => {
  const i = args.indexOf(`--${name}`)
  return i !== -1 && args[i + 1] ? args[i + 1] : fallback
}
const asJson = args.includes("--json")
const top = parseInt(getFlag("top", "40"), 10)
const months = parseInt(getFlag("months", "12"), 10)

const repoRootArg = getFlag("repo-root", "")
const repoRoot = path.resolve(repoRootArg || execSync("git rev-parse --show-toplevel").toString().trim())
const srcDir = path.resolve(repoRoot, getFlag("src", "src"))
// The src root the coverage-summary paths are rooted at; defaults to --src (Vitest ran in place). When it
// differs (Vitest ran from a copied tree), coverage keys are re-anchored from here onto --src before the join.
const coverageSrc = path.resolve(repoRoot, getFlag("coverage-src", getFlag("src", "src")))
const summaryPath = path.resolve(repoRoot, getFlag("coverage-summary", "coverage/coverage-summary.json"))
const coverageDir = path.dirname(summaryPath)
const mdOut = path.resolve(repoRoot, getFlag("out", path.join(coverageDir, "test-backlog.md")))
const jsonOut = getFlag("json-out", "") ? path.resolve(repoRoot, getFlag("json-out", "")) : ""

const toRel = (p) => path.relative(repoRoot, p).split(path.sep).join("/")
const srcRel = toRel(srcDir)
// Path relative to --src, so layer/exclusion rules are the same regardless of where src lives.
const subOf = (rel) => (rel === srcRel ? "" : rel.startsWith(srcRel + "/") ? rel.slice(srcRel.length + 1) : rel)

// ---- per-repo config: build/testBacklog.config.json (optional, override with --config) --------------
// { "include": ["lib/"], "exclude": ["test-utils/", "pages/", "App.tsx", "*.config.ts"] }
// Patterns match the path relative to --src. A trailing "/" is a directory (segment-anchored) match;
// "*"/"**" are globs; anything else is an exact file match. `include`, when non-empty, is an ALLOWLIST:
// a file must match it (and not match `exclude`) to be ranked. This is where each repo declares what's
// worth unit-testing — e.g. a component library allows only `lib/` and excludes its test-utils.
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
const matchesPattern = (s, p) =>
  p.endsWith("/") ? new RegExp("(^|/)" + escapeRe(p.slice(0, -1)) + "/").test(s) : p.includes("*") ? globToRe(p).test(s) : s === p
const matchesAny = (s, patterns) => patterns.some((p) => matchesPattern(s, p))
function loadConfig() {
  const cfgPath = path.resolve(repoRoot, getFlag("config", "build/testBacklog.config.json"))
  if (!fs.existsSync(cfgPath)) return { include: [], exclude: [] }
  try {
    const c = JSON.parse(fs.readFileSync(cfgPath, "utf8"))
    console.log(`Using backlog config: ${toRel(cfgPath)}`)
    return { include: Array.isArray(c.include) ? c.include : [], exclude: Array.isArray(c.exclude) ? c.exclude : [] }
  } catch (e) {
    console.warn(`WARN: could not parse ${toRel(cfgPath)} (${e.message}); ignoring it.`)
    return { include: [], exclude: [] }
  }
}
const cfg = loadConfig()

// Built-in universal excludes (tests, stories, type declarations, entry points), then the repo's config:
// its `exclude` patterns, and its `include` allowlist when set. Evaluated on the src-relative path.
const isBuiltInExcluded = (s) =>
  /\.(test|spec)\.(ts|tsx)$/.test(s) ||
  /\.stories\.(ts|tsx)$/.test(s) ||
  /\.d\.ts$/.test(s) ||
  s.startsWith("test/") ||
  s.startsWith("storybook/") ||
  s.includes("/types/") ||
  s.startsWith("types/") ||
  s === "types.ts" ||
  s === "index.ts" ||
  s === "index.tsx"
const isExcluded = (rel) => {
  const s = subOf(rel)
  if (isBuiltInExcluded(s)) return true
  if (cfg.exclude.length && matchesAny(s, cfg.exclude)) return true
  if (cfg.include.length && !matchesAny(s, cfg.include)) return true
  return false
}

// ---- 1. Enumerate source files (so never-imported files still appear) --------
/** @type {string[]} */
const sourceFiles = []
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full)
    else if (/\.(ts|tsx)$/.test(entry.name)) {
      const rel = toRel(full)
      if (!isExcluded(rel)) sourceFiles.push(rel)
    }
  }
}
if (fs.existsSync(srcDir)) walk(srcDir)
else console.warn(`⚠  source dir not found: ${srcRel}`)

// ---- 2. Load coverage summary (optional but recommended) --------------------
/** @type {Record<string, { pct: number, fns: number | null }>} rel -> coverage info */
const coverage = {}
// Re-anchor a coverage-summary key onto the enumerated --src tree. When --coverage-src differs from --src
// (Vitest ran from a copied tree) and the key sits under it, rewrite its prefix so the repo-relative key
// matches the enumerated file; otherwise fall back to the original repo-relative mapping (a no-op default).
const remapCoverageKey = (key) => {
  if (coverageSrc !== srcDir) {
    const keyAbs = path.resolve(repoRoot, key)
    if (keyAbs === coverageSrc || keyAbs.startsWith(coverageSrc + path.sep)) {
      return toRel(path.join(srcDir, path.relative(coverageSrc, keyAbs)))
    }
  }
  return toRel(key)
}
if (fs.existsSync(summaryPath)) {
  const summary = JSON.parse(fs.readFileSync(summaryPath, "utf8"))
  for (const [key, data] of Object.entries(summary)) {
    if (key === "total") continue
    coverage[remapCoverageKey(key)] = {
      pct: data.lines && typeof data.lines.pct === "number" ? data.lines.pct : 0,
      // functions.total === 0 means the file is type-declarations / bare constants — nothing
      // executable to unit-test. We drop those so the list stays actionable.
      fns: data.functions && typeof data.functions.total === "number" ? data.functions.total : null,
    }
  }
} else {
  console.warn(
    `⚠  ${toRel(summaryPath)} not found — run the coverage step first.\n` +
      "   Treating every file as 0% covered for now.\n",
  )
}

// ---- 3. Git churn -----------------------------------------------------------
const churnFor = (since) => {
  const sinceArg = since ? `--since="${since}"` : ""
  const out = execSync(`git log --no-merges --pretty=format: --name-only ${sinceArg}`, {
    cwd: repoRoot,
    maxBuffer: 64 * 1024 * 1024,
  }).toString()
  /** @type {Record<string, number>} */
  const counts = {}
  for (const line of out.split("\n")) {
    const rel = line.trim().replace(/\\/g, "/")
    if (rel.startsWith(srcRel + "/") && /\.(ts|tsx)$/.test(rel)) counts[rel] = (counts[rel] || 0) + 1
  }
  return counts
}
let churn = churnFor(`${months} months ago`)
if (Object.keys(churn).length === 0) churn = churnFor(null) // young repo: fall back to all history

// ---- 4. Score & classify ----------------------------------------------------
const layerOf = (rel) => {
  // Strip a leading "lib/" so component-library layouts (react-components: src/lib/components/…)
  // classify the same as app layouts (manage: src/components/…).
  const s = subOf(rel).replace(/^lib\//, "")
  if (s.startsWith("utils/")) return "utils"
  if (s.startsWith("api/")) return "api"
  if (s.startsWith("hooks/")) return "hooks"
  if (s.startsWith("components/")) return "components"
  if (s.startsWith("pages/") || s.startsWith("features/")) return "pages"
  return "other"
}
const testHint = {
  utils: "Vitest — pure in/out",
  api: "Vitest + MSW — assert request shape + error mapping",
  hooks: "renderHook + providers + MSW",
  components: "Testing Library — render + interact",
  pages: "Playwright e2e",
  other: "Vitest / Testing Library",
}

const rows = sourceFiles
  // Drop files with no executable functions (type-only / constant modules) once we have coverage data
  // to prove it — they'd otherwise sit at 0% forever.
  .filter((rel) => coverage[rel]?.fns !== 0)
  .map((rel) => {
    const cov = coverage[rel]?.pct ?? 0
    const ch = churn[rel] ?? 0
    const layer = layerOf(rel)
    // (1 - coverage) is the gap to close; (1 + churn) weights files that move often.
    const score = (1 - cov / 100) * (1 + ch)
    const quickWin = cov === 0 && (layer === "utils" || layer === "api")
    return { rel, file: subOf(rel), layer, cov, churn: ch, score, quickWin, hint: testHint[layer] }
  })
rows.sort((a, b) => b.score - a.score || b.churn - a.churn)

// ---- 5. Output --------------------------------------------------------------
if (asJson) {
  process.stdout.write(JSON.stringify(rows.slice(0, top), null, 2) + "\n")
  process.exit(0)
}

const layerSummary = {}
for (const r of rows) {
  const s = (layerSummary[r.layer] ??= { files: 0, covSum: 0 })
  s.files++
  s.covSum += r.cov
}
const layers = Object.entries(layerSummary)
  .sort()
  .map(([layer, s]) => ({ layer, files: s.files, avgCov: +(s.covSum / s.files).toFixed(1) }))

// backlog.json — consumed by the Coverage Hub's "What to test next" panel.
if (jsonOut) {
  const payload = {
    generated: new Date().toISOString(),
    months,
    top,
    totalFiles: rows.length,
    layers,
    files: rows.slice(0, top).map((r, i) => ({
      rank: i + 1,
      file: r.file,
      layer: r.layer,
      cov: +r.cov.toFixed(1),
      churn: r.churn,
      quickWin: r.quickWin,
      hint: r.hint,
    })),
  }
  fs.mkdirSync(path.dirname(jsonOut), { recursive: true })
  fs.writeFileSync(jsonOut, JSON.stringify(payload, null, 2) + "\n")
}

const lines = []
lines.push("# Test backlog", "")
lines.push(`_Generated by testBacklog.cjs. Ranked by (1 − coverage) × (1 + churn over ${months} months)._`, "")
lines.push("## Coverage by layer", "")
lines.push("| Layer | Files | Avg lines % |")
lines.push("| --- | --- | --- |")
for (const l of layers) lines.push(`| ${l.layer} | ${l.files} | ${l.avgCov}% |`)
lines.push("")
lines.push(`## Top ${top} files to test next`, "")
lines.push("| # | File | Layer | Lines % | Churn | Quick win | Suggested test |")
lines.push("| --- | --- | --- | --- | --- | --- | --- |")
rows.slice(0, top).forEach((r, i) => {
  lines.push(`| ${i + 1} | \`${r.file}\` | ${r.layer} | ${r.cov.toFixed(0)}% | ${r.churn} | ${r.quickWin ? "✅" : ""} | ${r.hint} |`)
})
lines.push("")
fs.mkdirSync(path.dirname(mdOut), { recursive: true })
fs.writeFileSync(mdOut, lines.join("\n"))

// Console summary
const pad = (s, n) => String(s).padEnd(n)
console.log(`\nTest backlog — ${rows.length} source files ranked\n`)
console.log(`${pad("#", 4)}${pad("Lines%", 8)}${pad("Churn", 7)}${pad("Layer", 12)}File`)
console.log("-".repeat(80))
rows.slice(0, Math.min(top, 25)).forEach((r, i) => {
  const flag = r.quickWin ? " ⚡" : ""
  console.log(`${pad(i + 1, 4)}${pad(r.cov.toFixed(0) + "%", 8)}${pad(r.churn, 7)}${pad(r.layer, 12)}${r.file}${flag}`)
})
console.log("-".repeat(80))
console.log(`⚡ = quick win (uncovered util/api — cheap to test, high value)`)
console.log(`\nFull ranked list written to ${toRel(mdOut)}${jsonOut ? ` (+ ${toRel(jsonOut)})` : ""}\n`)
