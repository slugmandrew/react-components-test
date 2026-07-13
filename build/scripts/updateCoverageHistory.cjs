#!/usr/bin/env node
/*
 * CANONICAL COPY: keep-server/build/scripts/updateCoverageHistory.cjs. This file is duplicated
 * byte-for-byte into the `manage` and `react-components` repos; after changing it here, run
 * `node scripts/coverage-scripts.cjs sync` from the coverage-hub root. (Kept as duplication on purpose
 * while it's small and low-churn - see the "Rolling this out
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
 * id ascending, so the chart's x-axis is chronological. Corrupt history fails without writing; a
 * first-ever build may seed history only when the input file is genuinely absent.
 *
 * Usage:
 *   node updateCoverageHistory.cjs \
 *     --slug        keep \
 *     --stats       <path to this build's stats.json> \
 *     --history-in  <path to existing history.json | may not exist> \
 *     --history-out <path to write merged history.json> \
 *     [--allow-missing-history] # required to seed when --history-in does not exist
 *     [--max 500]                # optional cap on retained points (oldest dropped)
 *
 * Remote Azure Files transaction (used by master pipelines):
 *   node updateCoverageHistory.cjs \
 *     --remote --slug keep --stats <stats.json> \
 *     --account-name stkeepcoverage --share-name reports --history-path keep/history.json \
 *     [--auth-mode key|login] [--backup-intent] [--max 500]
 *
 * Remote mode serializes existence check, download, merge, staged upload, and atomic promotion with a
 * lock directory. Azure CLI reads key credentials from standard environment variables; keys are never
 * CLI args.
 */

const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const BOOLEAN_ARGS = new Set(["allow-missing-history", "backup-intent", "remote"]);

function parseArgs(argv) {
  const parsed = {};
  for (let index = 2; index < argv.length; index++) {
    if (!argv[index].startsWith("--")) continue;
    const key = argv[index].slice(2);
    if (BOOLEAN_ARGS.has(key)) parsed[key] = true;
    else parsed[key] = argv[++index];
  }
  return parsed;
}

function usageError(message) {
  const error = new Error(message);
  error.exitCode = 2;
  return error;
}

function readJson(filePath, label) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (error) {
    throw new Error(`could not parse ${label} at ${filePath} (${error.message}); refusing to replace it.`);
  }
}

function parseNonNegativeInteger(value, fallback, name) {
  if (value === undefined) return fallback;
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 0) throw usageError(`--${name} must be a non-negative integer`);
  return parsed;
}

function mergeHistory(args) {
  const slug = args["slug"];
  const statsPath = args["stats"];
  const historyIn = args["history-in"];
  const historyOut = args["history-out"] || historyIn;
  const max = parseNonNegativeInteger(args["max"], 0, "max");

  if (!slug || !statsPath || !historyOut) throw usageError("--slug, --stats and --history-out are required");
  if (!fs.existsSync(statsPath)) throw usageError(`stats file not found at ${statsPath}`);

  const stats = readJson(statsPath, "coverage stats");
  let history = { slug, builds: [] };
  if (historyIn && fs.existsSync(historyIn)) {
    const parsed = readJson(historyIn, "coverage history");
    if (!parsed || !Array.isArray(parsed.builds)) {
      throw new Error(`coverage history at ${historyIn} had no builds[]; refusing to replace it.`);
    }
    history = { slug, builds: parsed.builds };
  } else if (historyIn && !args["allow-missing-history"]) {
    throw new Error(
      `coverage history file not found at ${historyIn}; refusing to seed without --allow-missing-history.`
    );
  }

  // Upsert by id, then sort by numeric id (falls back to string compare for non-numeric ids).
  const builds = history.builds.filter((build) => String(build.id) !== String(stats.id));
  builds.push(stats);
  builds.sort((a, b) => {
    const numericA = Number(a.id);
    const numericB = Number(b.id);
    if (Number.isFinite(numericA) && Number.isFinite(numericB)) return numericA - numericB;
    return String(a.id).localeCompare(String(b.id));
  });
  history.builds = max > 0 && builds.length > max ? builds.slice(builds.length - max) : builds;

  fs.writeFileSync(historyOut, JSON.stringify(history, null, 2) + "\n");
  console.log(
    `Coverage history for '${slug}': ${history.builds.length} point(s) -> ${historyOut} (added build ${stats.id}).`
  );
  return history;
}

function storageArgs(args) {
  const result = ["--account-name", args["account-name"]];
  if (args["auth-mode"]) result.push("--auth-mode", args["auth-mode"]);
  if (args["backup-intent"]) result.push("--backup-intent");
  return result;
}

function runAzure(arguments_, allowFailure = false, sensitiveValues = []) {
  const result = spawnSync("az", arguments_, { encoding: "utf8" });
  if (result.error) throw new Error(`could not start Azure CLI (${result.error.message})`);
  if (result.status !== 0 && !allowFailure) {
    let detail = (result.stderr || result.stdout || "unknown Azure CLI error").trim();
    for (const sensitiveValue of sensitiveValues) detail = detail.replaceAll(sensitiveValue, "[REDACTED]");
    throw new Error(`Azure CLI ${arguments_.slice(0, 3).join(" ")} failed: ${detail}`);
  }
  return result;
}

function sleep(milliseconds) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, milliseconds);
}

function acquireLock(args, lockPath, authArguments, owner) {
  const waitMilliseconds = parseNonNegativeInteger(args["lock-wait-ms"], 300000, "lock-wait-ms");
  const pollMilliseconds = parseNonNegativeInteger(args["lock-poll-ms"], 5000, "lock-poll-ms");
  const deadline = Date.now() + waitMilliseconds;
  let unexplainedCreateFailures = 0;

  while (true) {
    const create = runAzure(
      [
        "storage",
        "directory",
        "create",
        "--name",
        lockPath,
        "--share-name",
        args["share-name"],
        ...authArguments,
        "--fail-on-exist",
        "--metadata",
        `build_id=${owner}`,
      ],
      true
    );
    if (create.status === 0) return;

    const exists = runAzure([
      "storage",
      "directory",
      "exists",
      "--name",
      lockPath,
      "--share-name",
      args["share-name"],
      ...authArguments,
      "--query",
      "exists",
      "--output",
      "tsv",
    ]);
    const lockExists = exists.stdout.trim();
    if (lockExists !== "true" && lockExists !== "false") {
      throw new Error(`Azure returned invalid lock exists result: ${lockExists}`);
    }
    if (lockExists === "false") {
      unexplainedCreateFailures += 1;
      if (unexplainedCreateFailures < 3 && Date.now() < deadline) continue;
      const detail = (create.stderr || create.stdout || "unknown Azure CLI error").trim();
      throw new Error(`could not acquire history lock ${lockPath}: ${detail}`);
    }
    unexplainedCreateFailures = 0;
    if (Date.now() >= deadline) throw new Error(`timed out waiting for history lock ${lockPath}`);
    sleep(Math.min(pollMilliseconds, Math.max(0, deadline - Date.now())));
  }
}

function azureFileUrl(accountName, shareName, filePath) {
  const encodedPath = [shareName, ...filePath.split("/")].map(encodeURIComponent).join("/");
  return `https://${accountName}.file.core.windows.net/${encodedPath}`;
}

function promoteStagedHistory(args, stagedPath) {
  const sourceUrl = azureFileUrl(args["account-name"], args["share-name"], stagedPath);
  const destinationUrl = azureFileUrl(args["account-name"], args["share-name"], args["history-path"]);
  const headers = [
    "x-ms-version=2022-11-02",
    `x-ms-file-rename-source=${sourceUrl}`,
    "x-ms-file-rename-replace-if-exists=true",
  ];
  const restArguments = ["rest", "--method", "put"];

  if (args["auth-mode"] === "login") {
    restArguments.push("--url", `${destinationUrl}?comp=rename`, "--resource", "https://storage.azure.com/");
    if (args["backup-intent"]) headers.push("x-ms-file-request-intent=backup");
  } else {
    const expiry = new Date(Date.now() + 10 * 60 * 1000).toISOString().replace(/\.\d{3}Z$/, "Z");
    const sas = runAzure([
      "storage",
      "share",
      "generate-sas",
      "--name",
      args["share-name"],
      "--account-name",
      args["account-name"],
      "--auth-mode",
      "key",
      "--permissions",
      "rcwd",
      "--expiry",
      expiry,
      "--https-only",
      "--output",
      "tsv",
    ]).stdout.trim();
    if (!sas) throw new Error("Azure CLI returned an empty share SAS for atomic history promotion");
    headers[1] = `x-ms-file-rename-source=${sourceUrl}?${sas.replace(/^\?/, "")}`;
    restArguments.push("--url", `${destinationUrl}?comp=rename&${sas.replace(/^\?/, "")}`, "--skip-authorization-header");
    runAzure([...restArguments, "--headers", ...headers, "--output", "none"], false, [sas]);
    return;
  }

  runAzure([...restArguments, "--headers", ...headers, "--output", "none"]);
}

function remoteUpdate(args) {
  for (const name of ["slug", "stats", "account-name", "share-name", "history-path"]) {
    if (!args[name]) throw usageError(`--${name} is required with --remote`);
  }
  if (!fs.existsSync(args["stats"])) throw usageError(`stats file not found at ${args["stats"]}`);

  const stats = readJson(args["stats"], "coverage stats");
  const owner = String(stats.id ?? "unknown").replace(/[^A-Za-z0-9_-]/g, "_");
  const historyDirectory = path.posix.dirname(args["history-path"]);
  const lockPath = path.posix.join(historyDirectory, ".history-update.lock");
  const stagedPath = `${args["history-path"]}.pending-${owner}-${process.pid}`;
  const authArguments = storageArgs(args);
  const workspace = fs.mkdtempSync(path.join(os.tmpdir(), "coverage-history-"));
  const localHistory = path.join(workspace, "history.json");
  let lockHeld = false;
  let stagedMayExist = false;
  let primaryError = null;

  try {
    acquireLock(args, lockPath, authArguments, owner);
    lockHeld = true;

    const exists = runAzure([
      "storage",
      "file",
      "exists",
      "--share-name",
      args["share-name"],
      "--path",
      args["history-path"],
      ...authArguments,
      "--query",
      "exists",
      "--output",
      "tsv",
    ]).stdout.trim();
    if (exists !== "true" && exists !== "false") throw new Error(`Azure returned invalid exists result: ${exists}`);

    if (exists === "true") {
      runAzure([
        "storage",
        "file",
        "download",
        "--share-name",
        args["share-name"],
        "--path",
        args["history-path"],
        "--dest",
        localHistory,
        ...authArguments,
        "--output",
        "none",
      ]);
    }

    mergeHistory({
      slug: args["slug"],
      stats: args["stats"],
      "history-in": localHistory,
      "history-out": localHistory,
      "allow-missing-history": exists === "false",
      max: args["max"],
    });
    stagedMayExist = true;
    runAzure([
      "storage",
      "file",
      "upload",
      "--share-name",
      args["share-name"],
      "--path",
      stagedPath,
      "--source",
      localHistory,
      ...authArguments,
      "--output",
      "none",
    ]);
    promoteStagedHistory(args, stagedPath);
    stagedMayExist = false;
    console.log(`Uploaded serialized coverage history to ${args["share-name"]}/${args["history-path"]}.`);
  } catch (error) {
    primaryError = error;
    throw error;
  } finally {
    if (stagedMayExist) {
      try {
        runAzure([
          "storage",
          "file",
          "delete",
          "--share-name",
          args["share-name"],
          "--path",
          stagedPath,
          ...authArguments,
          "--output",
          "none",
        ]);
      } catch (cleanupError) {
        if (!primaryError) throw cleanupError;
        console.error(`ERROR: additionally failed to remove staged history ${stagedPath}: ${cleanupError.message}`);
      }
    }
    if (lockHeld) {
      try {
        runAzure([
          "storage",
          "directory",
          "delete",
          "--name",
          lockPath,
          "--share-name",
          args["share-name"],
          ...authArguments,
          "--output",
          "none",
        ]);
      } catch (releaseError) {
        if (!primaryError) throw releaseError;
        console.error(`ERROR: additionally failed to release history lock ${lockPath}: ${releaseError.message}`);
      }
    }
    fs.rmSync(workspace, { recursive: true, force: true });
  }
}

try {
  const args = parseArgs(process.argv);
  if (args["remote"]) remoteUpdate(args);
  else mergeHistory(args);
} catch (error) {
  console.error(`ERROR: ${error.message}`);
  process.exitCode = error.exitCode || 1;
}
