#!/usr/bin/env node
/*
 * CANONICAL COPY: keep-server/build/scripts/updateCoverageHistory.cjs. This file is duplicated
 * byte-for-byte into the `manage` and `react-components` repos; when you change it here, sync those
 * copies. (Kept as duplication on purpose while it's small and low-churn - see the "Rolling this out
 * to the other repos" note in build/code-coverage-report-hosting.md.)
 */
/*
 * Merges one build's stats.json (produced by buildCoverageSite.cjs) into a per-project history.json,
 * which the Coverage Hub (https://coverage.lasernet.dev) charts over time. See
 * build/code-coverage-report-hosting.md.
 *
 * The pipeline (master builds only) downloads the current <project>/history.json from the file share,
 * runs this to append the new point, then uploads it back. Pure Node, no dependencies.
 *
 *   history.json shape:  { "slug": "keep", "builds": [ <stats.json>, <stats.json>, ... ] }
 *
 * Builds are keyed by id (a re-run of the same build id replaces its entry) and kept sorted by numeric
 * id ascending, so the chart's x-axis is chronological. Missing/corrupt history starts a fresh list
 * rather than failing, so a first-ever build just seeds the file.
 *
 * Usage:
 *   node updateCoverageHistory.cjs \
 *     --slug        keep \
 *     --stats       <path to this build's stats.json> \
 *     --history-in  <path to existing history.json | may not exist> \
 *     --history-out <path to write merged history.json> \
 *     [--max 500]                # optional cap on retained points (oldest dropped)
 */

const fs = require("fs");

function parseArgs(argv) {
  const a = {};
  for (let i = 2; i < argv.length; i++) if (argv[i].startsWith("--")) a[argv[i].slice(2)] = argv[++i];
  return a;
}
const args = parseArgs(process.argv);
const slug = args["slug"];
const statsPath = args["stats"];
const historyIn = args["history-in"];
const historyOut = args["history-out"] || historyIn;
const max = args["max"] ? parseInt(args["max"], 10) : 0;

if (!slug || !statsPath || !historyOut) {
  console.error("ERROR: --slug, --stats and --history-out are required");
  process.exit(2);
}
if (!fs.existsSync(statsPath)) {
  console.error(`ERROR: stats file not found at ${statsPath}`);
  process.exit(2);
}

const stats = JSON.parse(fs.readFileSync(statsPath, "utf8"));

let history = { slug, builds: [] };
if (historyIn && fs.existsSync(historyIn)) {
  try {
    const parsed = JSON.parse(fs.readFileSync(historyIn, "utf8"));
    if (parsed && Array.isArray(parsed.builds)) history = { slug, builds: parsed.builds };
    else console.warn(`WARN: ${historyIn} had no builds[]; starting fresh.`);
  } catch (e) {
    console.warn(`WARN: could not parse ${historyIn} (${e.message}); starting fresh.`);
  }
}

// Upsert by id, then sort by numeric id (falls back to string compare for non-numeric ids).
const builds = history.builds.filter((b) => String(b.id) !== String(stats.id));
builds.push(stats);
builds.sort((a, b) => {
  const na = Number(a.id), nb = Number(b.id);
  if (Number.isFinite(na) && Number.isFinite(nb)) return na - nb;
  return String(a.id).localeCompare(String(b.id));
});
history.builds = max > 0 && builds.length > max ? builds.slice(builds.length - max) : builds;

fs.writeFileSync(historyOut, JSON.stringify(history, null, 2) + "\n");
console.log(`Coverage history for '${slug}': ${history.builds.length} point(s) -> ${historyOut} (added build ${stats.id}).`);
