#!/usr/bin/env node
/*
 * CANONICAL COPY: keep-server/build/scripts/buildCoverageSite.cjs. This file is duplicated
 * byte-for-byte into the `manage` and `react-components` repos; after changing it here, run
 * `node scripts/coverage-scripts.cjs sync` from the coverage-hub root. (Kept as duplication on purpose
 * while it's small and low-churn - see the "Rolling this out
 * to the other repos" note in build/code-coverage-report-hosting.md.)
 */
/*
 * Assembles the per-build code-coverage site that gets uploaded to the coverage host
 * (https://coverage.lasernet.dev/<buildId>/). See build/code-coverage-report-hosting.md.
 *
 * It:
 *   1. Reads the headline metrics from the frontend (Vitest) and backend (JaCoCo) reports.
 *   2. Copies both native HTML reports into <out>/frontend and <out>/backend.
 *   3. Writes <out>/index.html  - a landing page: 4 metrics x 2 tiers + two buttons.
 *   4. Writes <out>/coverage-summary.md - an Azure DevOps build-summary snippet.
 *   5. Prints the percentages to stdout for the build log.
 *
 * Pure Node, no external dependencies. Missing inputs degrade to "N/A" rather than failing,
 * so a tier whose tests didn't produce coverage (e.g. under --fail-at-end) won't break the build.
 *
 * Usage:
 *   node buildCoverageSite.js \
 *     [--streams <json-file>] # opt-in named reports; replaces legacy input flags
 *     --frontend-cov <dir>      # Vitest coverage dir (contains index.html + coverage-summary.json)
 *     [--jacoco-html <dir>]     # JaCoCo aggregate HTML dir; OMIT for a frontend-only repo (single card)
 *     --out          <dir>      # output dir to assemble (typically .../coverage-site/<buildId>)
 *     --build-id     <id>
 *     --base-url     https://coverage.lasernet.dev
 *     [--branch <name>] [--commit <sha>]
 *     [--collection-url <url> --team-project <name> --repository <name>]
 *     [--pr-id <id>] [--source-version-message <text>]
 */

const fs = require("fs");
const path = require("path");

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) args[a.slice(2)] = argv[++i];
  }
  return args;
}

const args = parseArgs(process.argv);
const frontendCov = args["frontend-cov"];
const jacocoHtml = args["jacoco-html"];
const outDir = args["out"];
const buildId = args["build-id"] || "local";
const baseUrl = (args["base-url"] || "https://coverage.lasernet.dev").replace(/\/$/, "");
const branch = args["branch"] || "";
const commit = args["commit"] || "";
const project = args["project"] || "";
const projectName = args["project-name"] || project; // display label for the breadcrumb; falls back to slug
const collectionUrl = args["collection-url"] || "";
const teamProject = args["team-project"] || "";
const repository = args["repository"] || "";
const prId = args["pr-id"] || "";
const sourceVersionMessage = args["source-version-message"] || "";
// Optional: also emit a variant for the Azure DevOps Code Coverage tab. That tab renders HTML in a
// JS-stripped sandbox and has no local frontend/backend dirs, so its buttons must be ABSOLUTE links
// to the hosted reports (opened in a new tab).
const tabOut = args["tab-out"];

if (!outDir) {
  console.error("ERROR: --out is required");
  process.exit(2);
}

const METRICS = ["lines", "branches", "functions", "statements"];
const NA = { pct: null, covered: null, total: null };

/* ---------- Frontend: Vitest coverage-summary.json ---------- */
function readFrontend(dir) {
  const result = { lines: NA, branches: NA, functions: NA, statements: NA };
  if (!dir) return result;
  const summaryPath = path.join(dir, "coverage-summary.json");
  if (!fs.existsSync(summaryPath)) {
    console.warn(`WARN: frontend summary not found at ${summaryPath}`);
    return result;
  }
  try {
    const total = JSON.parse(fs.readFileSync(summaryPath, "utf8")).total || {};
    for (const m of METRICS) {
      if (total[m]) {
        result[m] = {
          pct: typeof total[m].pct === "number" ? total[m].pct : null,
          covered: total[m].covered,
          total: total[m].total,
        };
      }
    }
  } catch (e) {
    console.warn(`WARN: failed to parse frontend summary: ${e.message}`);
  }
  return result;
}

/* ---------- Backend: JaCoCo jacoco.xml report-level counters ----------
 * The report-level (grand total) <counter> elements are the last occurrence of each type in the
 * file (they appear after every <package>), so we keep the last match per type.
 * JaCoCo -> our metric mapping: LINE->lines, BRANCH->branches, METHOD->functions, INSTRUCTION->statements.
 */
function readBackend(dir) {
  const result = { lines: NA, branches: NA, functions: NA, statements: NA };
  if (!dir) return result;
  const xmlPath = path.join(dir, "jacoco.xml");
  if (!fs.existsSync(xmlPath)) {
    console.warn(`WARN: backend jacoco.xml not found at ${xmlPath}`);
    return result;
  }
  const map = { LINE: "lines", BRANCH: "branches", METHOD: "functions", INSTRUCTION: "statements" };
  try {
    const xml = fs.readFileSync(xmlPath, "utf8");
    const re = /<counter\s+type="(\w+)"\s+missed="(\d+)"\s+covered="(\d+)"\s*\/>/g;
    const last = {};
    let m;
    while ((m = re.exec(xml)) !== null) last[m[1]] = { missed: +m[2], covered: +m[3] };
    for (const [jacoco, metric] of Object.entries(map)) {
      const c = last[jacoco];
      if (c) {
        const total = c.missed + c.covered;
        result[metric] = { pct: total ? (c.covered / total) * 100 : null, covered: c.covered, total };
      }
    }
  } catch (e) {
    console.warn(`WARN: failed to parse jacoco.xml: ${e.message}`);
  }
  return result;
}

/* ---------- helpers ---------- */
const fmtPct = (v) => (v == null ? "N/A" : `${v.toFixed(1)}%`);
const ratio = (mm) => (mm.covered == null ? "" : `${mm.covered.toLocaleString()} / ${mm.total.toLocaleString()}`);
// Escape developer-controlled / display metadata (branch, commit, build id, project name) before it goes
// into HTML: git refs can contain <, >, &, " and would otherwise allow stored HTML/script injection on
// the authenticated coverage host. Report links are assembled from trusted pipeline constants, not this.
const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
function azureDevOpsLinks() {
  if (!collectionUrl || !teamProject || !/^\d+$/.test(String(buildId))) return {};
  try {
    const collection = new URL(collectionUrl);
    if (collection.protocol !== "https:" || collection.username || collection.password) {
      console.warn("WARN: Azure DevOps collection URL must be an HTTPS URL without credentials; source links omitted");
      return {};
    }
    collection.search = "";
    collection.hash = "";
    const root = collection.toString().replace(/\/$/, "");
    const projectPath = encodeURIComponent(teamProject);
    const buildUrl = `${root}/${projectPath}/_build/results?buildId=${encodeURIComponent(buildId)}`;
    // PR builds expose System.PullRequest.PullRequestId directly. The later master build does not,
    // so recover the ID from either merge subject Azure Repos commonly generates.
    const mergedPr = sourceVersionMessage.match(/^(?:Merged PR|Merge pull request) (\d+)(?::|\s|$)/i);
    const effectivePrId = /^\d+$/.test(prId) ? prId : mergedPr ? mergedPr[1] : "";
    const pullRequestUrl =
      repository && effectivePrId
        ? `${root}/${projectPath}/_git/${encodeURIComponent(repository)}/pullrequest/${encodeURIComponent(effectivePrId)}`
        : "";
    return { buildUrl, pullRequestUrl, effectivePrId };
  } catch {
    console.warn("WARN: invalid Azure DevOps collection URL; source links omitted");
    return {};
  }
}
function band(v) {
  if (v == null) return "na";
  if (v >= 80) return "good";
  if (v >= 50) return "warn";
  return "bad";
}
const LABELS = { lines: "Lines", branches: "Branches", functions: "Functions", statements: "Statements" };
const BAND_HEX = { good: "#35d6a4", warn: "#f5c451", bad: "#fb7286", na: "#5a688a" };

/* A single-stat SVG "donut" for one tier's headline LINE coverage. Used only in the Azure DevOps Code
 * Coverage tab: a big, distinctive stat that (if the tab sanitizer passes inline SVG) gets close to the
 * hosted look - an arc, a big band-coloured number, a label - which flat sanitized HTML can't. Kept to
 * primitives (circle/text, literal hex, no gradients/defs/filters) to maximise the odds it survives. */
function donutSvg(pct, tierLabel) {
  const hex = BAND_HEX[band(pct)];
  const r = 54, C = 2 * Math.PI * r;
  const arc = ((pct == null ? 0 : Math.max(0, Math.min(100, pct))) / 100) * C;
  const num = pct == null ? "N/A" : `${pct.toFixed(1)}%`;
  const mono = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
  return `<svg width="164" height="176" viewBox="0 0 164 176" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${tierLabel} lines coverage ${num}">
    <circle cx="82" cy="74" r="${r}" fill="none" stroke="#26314b" stroke-width="12"/>
    <circle cx="82" cy="74" r="${r}" fill="none" stroke="${hex}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${arc.toFixed(1)} ${(C - arc).toFixed(1)}" transform="rotate(-90 82 74)"/>
    <text x="82" y="78" text-anchor="middle" font-family="${mono}" font-size="30" font-weight="700" fill="${hex}">${num}</text>
    <text x="82" y="98" text-anchor="middle" font-family="${mono}" font-size="11" letter-spacing="1.5" fill="#8d9ab6">LINES</text>
    <text x="82" y="158" text-anchor="middle" font-family="${mono}" font-size="13" letter-spacing="2" fill="#e8ecf7">${tierLabel.length <= 18 ? tierLabel.toUpperCase() : "COVERAGE"}</text>
  </svg>`;
}

function copyReport(srcDir, destDir, tier) {
  if (srcDir && fs.existsSync(path.join(srcDir, "index.html"))) {
    fs.cpSync(srcDir, destDir, { recursive: true });
    return true;
  }
  console.warn(`WARN: ${tier} HTML report (index.html) not found in ${srcDir}; button will be disabled`);
  fs.mkdirSync(destDir, { recursive: true });
  fs.writeFileSync(
    path.join(destDir, "index.html"),
    `<!doctype html><meta charset="utf-8"><title>No ${tier} report</title>` +
      `<body style="font-family:sans-serif;padding:2rem"><h1>No ${tier} coverage report</h1>` +
      `<p>This build did not produce a ${tier} coverage report.</p>`
  );
  return false;
}

/* ---------- build ----------
 * Backend is optional: omit --jacoco-html for a frontend-only repo and the backend card, report
 * copy, summary row and log line are all skipped (the page renders a single Frontend card). */
const namedStreams = !!args["streams"];
function reportDefinitions() {
  if (!namedStreams) return [
    { id: "frontend", label: "Frontend", format: "vitest", directory: frontendCov },
    ...(jacocoHtml ? [{ id: "backend", label: "Backend", format: "jacoco", directory: jacocoHtml }] : []),
  ];
  if (frontendCov || jacocoHtml) throw new Error("--streams cannot be combined with legacy report arguments");
  const configPath = path.resolve(args["streams"]);
  const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
  if (!config || !Array.isArray(config.streams) || !config.streams.length) throw new Error("streams must be a non-empty array");
  const seen = new Set();
  return config.streams.map(stream => {
    if (!stream || typeof stream.id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(stream.id) || stream.id.length > 64 || ["id", "date", "commit", "branch", "constructor", "prototype"].includes(stream.id) || seen.has(stream.id)) {
      throw new Error("stream IDs must be unique safe slugs of at most 64 characters");
    }
    seen.add(stream.id);
    for (const field of ["label", "scope", "directory"]) {
      if (typeof stream[field] !== "string" || !stream[field].trim()) throw new Error(`stream ${stream.id} requires ${field}`);
    }
    // Optional short label for the compact SVG donut (Azure DevOps Code Coverage tab), where the full
    // label is too long to fit and would otherwise fall back to a generic "COVERAGE" caption.
    if (stream.tabLabel !== undefined && (typeof stream.tabLabel !== "string" || !stream.tabLabel.trim())) {
      throw new Error(`stream ${stream.id} tabLabel must be a non-empty string`);
    }
    if (!["vitest", "jacoco"].includes(stream.format)) throw new Error(`unsupported format for ${stream.id}`);
    if (stream.status !== undefined && !["complete", "failed"].includes(stream.status)) throw new Error(`invalid status for ${stream.id}`);
    return { ...stream, directory: path.resolve(path.dirname(configPath), stream.directory) };
  });
}
// Validate the entire configuration before creating output or copying reports.
const definitions = reportDefinitions();
const reports = definitions.map(definition => {
  const data = definition.format === "jacoco" ? readBackend(definition.directory) : readFrontend(definition.directory);
  for (const metric of METRICS) if (namedStreams && data[metric].total === 0) data[metric] = { ...data[metric], pct: null };
  const valid = METRICS.every(metric => data[metric].total === 0 || (Number.isFinite(data[metric].pct) && data[metric].pct >= 0 && data[metric].pct <= 100))
    && METRICS.some(metric => Number.isFinite(data[metric].pct));
  const status = definition.status === "failed" ? "failed" : valid ? "complete" : "unavailable";
  return { ...definition, data: namedStreams && status !== "complete" ? Object.fromEntries(METRICS.map(m => [m, NA])) : data,
    status, folder: namedStreams ? `streams/${definition.id}` : definition.id };
});
fs.mkdirSync(outDir, { recursive: true });
for (const report of reports) report.available = copyReport(report.directory, path.join(outDir, report.folder), report.id);

const eBuildId = escapeHtml(buildId);
const eProjectName = escapeHtml(projectName);
const { buildUrl, pullRequestUrl, effectivePrId } = azureDevOpsLinks();
const metaBits = [
  branch && `branch <code>${escapeHtml(branch)}</code>`,
  commit && `commit <code>${escapeHtml(commit.slice(0, 8))}</code>`,
]
  .filter(Boolean)
  .join(" &middot; ");

// linkBase: "" for the hosted page (relative frontend/ + backend/), or the absolute build URL for the
// DevOps tab variant. newTab: open report links in a new tab (used by the tab variant).
function renderPage(linkBase, newTab) {
  // _top (not _blank): the DevOps tab's sandboxed iframe blocks popups, so a plain left-click on a
  // _blank link does nothing (only ctrl/middle-click works). Top-level navigation is allowed on user
  // activation, so _top makes single-click work - it navigates the whole tab to the report.
  const tgt = newTab ? ' target="_top"' : "";
  const card = (title, subtitle, data, file, enabled) => {
    const m = METRICS.map((key) => {
      const d = data[key] || NA;
      return `<div class="metric ${band(d.pct)}">
          <span class="label">${LABELS[key]}</span>
          <span class="pct">${fmtPct(d.pct)}</span>
          <span class="ratio">${ratio(d)}</span>
        </div>`;
    });
    // DevOps tab strips the grid, so render the 2x2 metrics as a table there; hosted keeps the grid.
    const metricsHtml = newTab
      ? `<table class="tabmetrics"><tr><td>${m[0]}</td><td>${m[1]}</td></tr><tr><td>${m[2]}</td><td>${m[3]}</td></tr></table>`
      : `<div class="metrics">\n${m.join("\n")}\n      </div>`;
    // Hosted page: each tier deep-links to its native report. The DevOps tab drops these in favour of
    // one clear launcher (below) to the full hosted report - it's a signpost, not a replica.
    const btn = newTab
      ? ""
      : enabled
        ? `<a class="btn" href="${linkBase}${file}"${tgt}>Open ${title} report &rarr;</a>`
        : `<span class="btn disabled">No ${title} report</span>`;
    return `    <section class="tier">
      <header><h2>${title}</h2><p>${subtitle}</p></header>
      ${metricsHtml}
      ${btn}
    </section>`;
  };
  const footer = newTab
    ? `<footer>Sign-in required &middot; build ${eBuildId} &middot; reports kept per build.</footer>`
    : `<footer>Generated for build ${eBuildId}. Reports are kept per build.</footer>`;
  // The DevOps tab is a sanitized mirror that can't be the real thing, so its primary action is a clear
  // launcher to the full interactive report (charts, trends, native drill-downs) on the hosted site.
  const cta = newTab
    ? `<a class="cta" href="${baseUrl}/${buildId}/" target="_top">View the full interactive report on coverage.lasernet.dev &rarr;</a>`
    : "";
  // Breadcrumbs on the hosted page: Home (hub) -> project (hub project view) -> this build. Needs the
  // project slug (--project); omitted on the DevOps tab variant (its footer already links to the hub).
  const crumb =
    !newTab && project
      ? `<nav class="crumbs"><a href="https://coverage.lasernet.dev/">Home</a>` +
        `<span class="sep">&rsaquo;</span><a href="https://coverage.lasernet.dev/#${project}">${eProjectName}</a>` +
        `<span class="sep">&rsaquo;</span><span class="cur">build ${eBuildId}</span></nav>`
      : "";
  const sourceLinks =
    !newTab && buildUrl
      ? `<nav class="source-links" aria-label="Build provenance">` +
        `<a href="${escapeHtml(buildUrl)}" target="_blank" rel="noopener noreferrer">Pipeline run &rarr;</a>` +
        (pullRequestUrl
          ? `<a href="${escapeHtml(pullRequestUrl)}" target="_blank" rel="noopener noreferrer">Pull request #${escapeHtml(effectivePrId)} &rarr;</a>`
          : "") +
        `</nav>`
      : "";
  const cards = reports.map(r => card(escapeHtml(r.label),
    namedStreams ? `${escapeHtml(r.scope)} &middot; ${r.format === "vitest" ? "Vitest" : "JaCoCo"} &middot; ${r.status}`
      : r.format === "vitest" ? "Vitest &middot; React/TypeScript" : "JaCoCo &middot; aggregate",
    r.data, `${r.folder}/index.html`, r.available));
  // Tab: a single key stat (headline LINE %) per tier as an SVG donut - deliberately not the full metric
  // grid, so it reads as a distinct glance-and-go rather than a lesser copy of the hosted page. Plus a
  // small text caption that carries the numbers (and covered/total) as a fallback if the sanitizer drops
  // the SVG. Hosted: the full responsive card grid, unchanged.
  const donuts = reports.map(r => donutSvg(r.data.lines.pct, escapeHtml(r.tabLabel || r.label)));
  const tabStat =
    donuts.length > 1
      ? `<table class="tabtiers">${donuts.map((d, i) => `${i % 2 === 0 ? "<tr>" : ""}<td>${d}</td>${i % 2 === 1 || i === donuts.length - 1 ? "</tr>" : ""}`).join("")}</table>`
      : `<div class="stat-one">${donuts[0]}</div>`;
  const cap = (label, d) => `${label} <b>${fmtPct(d.lines ? d.lines.pct : null)}</b>${d.lines && ratio(d.lines) ? ` (${ratio(d.lines)})` : ""}`;
  const capText = reports.map(r => cap(escapeHtml(r.label) + (namedStreams ? ` (${r.status})` : ""), r.data)).join(" &nbsp;&middot;&nbsp; ");
  const statCaption = newTab ? `<p class="statcaption">${capText} &mdash; lines coverage</p>` : "";
  const mainContent = newTab ? tabStat : `<div class="tiers">\n${cards.join("\n")}\n    </div>`;
  // Hosted page (real browser): the full Coverage Hub design language - ink palette + radial-glow
  // background, monospace numerics, indigo accent, semantic bands, CSS variables, grid/flex, clamp().
  const hostedCss = `
  :root {
    --ink:#0c1120; --ink-2:#0f1526; --surface:#141c31; --surface-2:#1a2440;
    --line:#26314b; --line-soft:#1d2740; --text:#e8ecf7; --muted:#8d9ab6; --faint:#5a688a;
    --accent:#8b93ff; --good:#35d6a4; --warn:#f5c451; --bad:#fb7286; --na:#5a688a;
    --mono: ui-monospace, "SF Mono", "JetBrains Mono", "Cascadia Code", "Roboto Mono", Menlo, Consolas, monospace;
    --sans: system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    color-scheme: dark;
  }
  * { box-sizing: border-box; }
  body { font-family: var(--sans); margin: 0; color: var(--text); line-height: 1.5;
         background-color: #0c1120;
         background-image: radial-gradient(1100px 520px at 78% -12%, rgba(139,147,255,.13), transparent 60%),
                           radial-gradient(900px 500px at 8% 4%, rgba(56,207,230,.07), transparent 55%);
         background-attachment: fixed; min-height: 100vh; -webkit-font-smoothing: antialiased; }
  /* Width + padding match the Coverage Hub's .shell (max-width 1120px) so navigating between the hub
     and a report doesn't shift the layout. */
  .wrap { max-width: 1120px; margin: 0 auto; padding: clamp(1.5rem, 4vw, 3.5rem) clamp(1rem, 4vw, 2rem) 4rem; }
  a { color: var(--accent); }
  .eyebrow { font-family: var(--mono); font-size: .72rem; letter-spacing: .22em; text-transform: uppercase;
             color: var(--accent); margin: 0 0 .7rem; display: flex; align-items: center; gap: .6rem; }
  .eyebrow::before { content: ""; width: 28px; height: 1px; background: linear-gradient(90deg, var(--accent), transparent); }
  h1 { font-size: clamp(2.1rem, 5vw, 3.1rem); line-height: 1.02; font-weight: 640; letter-spacing: -.02em; margin: 0 0 .3rem; text-wrap: balance; }
  .sub { color: var(--muted); margin: 0 0 2.5rem; font-size: 1.02rem; }
  .sub code { font-family: var(--mono); color: var(--text); background: var(--surface-2); padding: .05rem .35rem; border-radius: 5px; font-size: .85em; }
  .source-links { display: flex; flex-wrap: wrap; gap: .65rem; margin: -1.4rem 0 2.5rem; }
  .source-links a { border: 1px solid var(--line); border-radius: 8px; padding: .45rem .7rem; text-decoration: none;
                    font-family: var(--mono); font-size: .72rem; letter-spacing: .03em; background: var(--surface); }
  .source-links a:hover { border-color: var(--accent); }
  .crumbs { font-family: var(--mono); font-size: .72rem; letter-spacing: .04em; color: var(--faint); margin: 0 0 1.4rem; display: flex; flex-wrap: wrap; gap: .45rem; align-items: center; }
  .crumbs a { color: var(--accent); text-decoration: none; }
  .crumbs a:hover { text-decoration: underline; }
  .crumbs .sep { color: var(--line); }
  .crumbs .cur { color: var(--muted); }
  .tiers { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.2rem; }
  .tier { position: relative; overflow: hidden; background: linear-gradient(180deg, var(--surface) 0%, var(--ink-2) 100%);
          border: 1px solid var(--line); border-radius: 16px; padding: 1.5rem; display: flex; flex-direction: column; }
  .tier::before { content: ""; position: absolute; inset: 0 0 auto; height: 1px;
                  background: linear-gradient(90deg, transparent, rgba(255,255,255,.14), transparent); }
  .tier header h2 { margin: 0; font-size: 1.2rem; font-weight: 600; letter-spacing: -.01em; }
  .tier header p { margin: .2rem 0 1.3rem; color: var(--faint); font-size: .78rem; font-family: var(--mono); letter-spacing: .03em; }
  .metrics { display: grid; grid-template-columns: 1fr 1fr; gap: .6rem; margin-bottom: 1.4rem; }
  .metric { background: var(--ink); border: 1px solid var(--line-soft); border-left: 3px solid var(--na); border-radius: 10px; padding: .65rem .8rem; }
  .metric .label { display: block; font-family: var(--mono); font-size: .62rem; text-transform: uppercase; letter-spacing: .12em; color: var(--muted); }
  .metric .pct { display: block; font-family: var(--mono); font-size: 1.55rem; font-weight: 600; font-variant-numeric: tabular-nums; line-height: 1.35; letter-spacing: -.01em; }
  .metric .ratio { font-family: var(--mono); font-size: .64rem; color: var(--faint); }
  .metric.good { border-left-color: var(--good); } .metric.good .pct { color: var(--good); }
  .metric.warn { border-left-color: var(--warn); } .metric.warn .pct { color: var(--warn); }
  .metric.bad  { border-left-color: var(--bad); }  .metric.bad .pct  { color: var(--bad); }
  .metric.na   { border-left-color: var(--na); }   .metric.na .pct   { color: var(--muted); }
  .btn { margin-top: auto; display: block; text-align: center; text-decoration: none; font-weight: 600; font-size: .92rem;
         padding: .8rem 1rem; border-radius: 10px; background: var(--accent); color: #0c1120; transition: filter .15s; }
  .btn:hover { filter: brightness(1.12); }
  .btn.disabled { background: var(--surface-2); color: var(--faint); cursor: not-allowed; }
  footer { margin-top: 2.6rem; padding-top: 1.4rem; border-top: 1px solid var(--line-soft); color: var(--faint);
           font-size: .78rem; font-family: var(--mono); letter-spacing: .03em; text-align: center; }
  footer a { color: var(--accent); }`;
  // Azure DevOps Code Coverage tab: its HTML sanitizer strips modern CSS (CSS custom properties/var(),
  // clamp(), gradients, grid/flex, ::before) - which left the tab completely UNSTYLED once the shared
  // sheet went variable-based. So the tab gets its own minimal stylesheet using only sanitizer-safe
  // constructs: literal hex colours, <table> layout, and simple box properties. Same palette as above -
  // keep the two in sync.
  const tabCss = `
  body { font-family: -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; margin: 0; background-color: #0c1120; color: #e8ecf7; }
  .wrap { max-width: 1120px; margin: 0 auto; padding: 24px 16px 40px; }
  a { color: #8b93ff; }
  .eyebrow { font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #8b93ff; margin: 0 0 10px; }
  h1 { font-size: 32px; font-weight: 600; margin: 0 0 4px; }
  .sub { color: #8d9ab6; margin: 0 0 16px; font-size: 15px; }
  .sub code { color: #e8ecf7; background: #1a2440; padding: 1px 5px; border-radius: 4px; }
  .tabtiers { width: 100%; margin: 4px auto; }
  .tabtiers td { width: 50%; vertical-align: middle; padding: 0 8px; text-align: center; }
  .stat-one { text-align: center; }
  .statcaption { text-align: center; color: #8d9ab6; font-size: 12.5px; margin: 6px 0 2px; }
  .statcaption b { color: #e8ecf7; font-weight: 600; }
  .cta { display: block; text-align: center; text-decoration: none; font-weight: 600; font-size: 15px; margin: 18px 0 4px; padding: 14px 16px; border-radius: 10px; background: #8b93ff; color: #0c1120; }
  footer { margin-top: 20px; padding-top: 14px; border-top: 1px solid #1d2740; color: #5a688a; font-size: 12px; text-align: center; }
  footer a { color: #8b93ff; }`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Code coverage &middot; build ${eBuildId}</title>
<style>${newTab ? tabCss : hostedCss}</style>
</head>
<body>
  <div class="wrap">
    ${crumb}
    <p class="eyebrow">Lasernet &middot; Engineering</p>
    <h1>Code coverage</h1>
    <p class="sub">Build ${eBuildId}${metaBits ? " &middot; " + metaBits : ""}</p>
    ${sourceLinks}
    ${mainContent}
    ${statCaption}
    ${cta}
    ${footer}
  </div>
</body>
</html>
`;
}

fs.writeFileSync(path.join(outDir, "index.html"), renderPage("", false));
if (tabOut) {
  fs.mkdirSync(tabOut, { recursive: true });
  fs.writeFileSync(path.join(tabOut, "index.html"), renderPage(`${baseUrl}/${buildId}/`, true));
  // Bundle the full native reports into the tab dir too. PublishCodeCoverageResults@1 publishes this
  // whole dir as the "Code Coverage Report" build artifact, so it now contains the actual reports
  // (downloadable), not just the landing page. The tab itself still only renders index.html.
  for (const sub of reports.map(r => r.folder)) {
    const src = path.join(outDir, sub);
    if (fs.existsSync(src)) fs.cpSync(src, path.join(tabOut, sub), { recursive: true });
  }
  console.log(`Wrote DevOps Code Coverage tab page (+ bundled reports) to: ${tabOut}`);
}

/* ---------- Azure DevOps build-summary markdown ---------- */
const link = `${baseUrl}/${buildId}/`;
const mdRow = (tier, d) =>
  `| ${tier} | ${fmtPct(d.lines.pct)} | ${fmtPct(d.branches.pct)} | ${fmtPct(d.functions.pct)} | ${fmtPct(d.statements.pct)} |`;
const mdText = value => escapeHtml(value).replace(/\|/g, "&#124;").replace(/[\r\n]/g, " ");
const mdRows = reports.map(r => mdRow(`${mdText(r.label)} (${r.format === "vitest" ? "Vitest" : "JaCoCo"}${namedStreams ? `; ${r.status}` : ""})`, r.data));
const md = `## Code coverage

| Tier | Lines | Branches | Functions | Statements |
| --- | --- | --- | --- | --- |
${mdRows.join("\n")}

[**View full reports for this build &rarr;**](${link})
`;
fs.writeFileSync(path.join(outDir, "coverage-summary.md"), md);

/* ---------- stats.json: this build's data point for the Coverage Hub trend ----------
 * A compact per-build record (one pct per metric per tier). The publish pipeline appends it to the
 * per-project <project>/history.json (master builds only) via updateCoverageHistory.cjs, which the
 * hub at coverage.lasernet.dev charts over time. Kept small on purpose: pct-only, no covered/total. */
const pcts = (tier) => {
  const o = {};
  for (const m of METRICS) o[m] = tier[m] && typeof tier[m].pct === "number" ? +tier[m].pct.toFixed(2) : null;
  return o;
};
const stats = {
  id: String(buildId),
  date: new Date().toISOString(),
  branch,
  commit: commit ? commit.slice(0, 7) : "",
};
if (namedStreams) {
  stats.schemaVersion = 2;
  stats.streams = Object.fromEntries(reports.map(r => [r.id, { ...pcts(r.data), label: r.label, scope: r.scope, status: r.status }]));
} else {
  for (const report of reports) stats[report.id] = pcts(report.data);
}
if (project) stats.project = project;
fs.writeFileSync(path.join(outDir, "stats.json"), JSON.stringify(stats, null, 2) + "\n");

/* ---------- build log ---------- */
const line = (tier, d) =>
  `${tier.padEnd(18)} lines ${fmtPct(d.lines.pct).padStart(6)}  branches ${fmtPct(d.branches.pct).padStart(6)}` +
  `  functions ${fmtPct(d.functions.pct).padStart(6)}  statements ${fmtPct(d.statements.pct).padStart(6)}`;
console.log("Code coverage summary:");
for (const r of reports) console.log("  " + line(`${r.label} (${r.format === "vitest" ? "Vitest" : "JaCoCo"}${namedStreams ? `; ${r.status}` : ""})`, r.data));
console.log(`Assembled coverage site at: ${outDir}`);
console.log(`Will be available at: ${link}`);
