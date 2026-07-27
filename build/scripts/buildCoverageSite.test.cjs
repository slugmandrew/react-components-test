const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

test("renders developer-controlled metadata as text in generated pages", () => {
  const workspace = fs.mkdtempSync(path.join(os.tmpdir(), "coverage-site-test-"));
  const frontendCov = path.join(workspace, "coverage");
  const outDir = path.join(workspace, "coverage-site");
  const tabOut = path.join(workspace, "coverage-tab");

  try {
    fs.mkdirSync(frontendCov, { recursive: true });
    fs.writeFileSync(path.join(frontendCov, "index.html"), "<!doctype html><title>Coverage</title>");
    fs.writeFileSync(
      path.join(frontendCov, "coverage-summary.json"),
      JSON.stringify({
        total: {
          lines: { total: 10, covered: 8, skipped: 0, pct: 80 },
          branches: { total: 10, covered: 7, skipped: 0, pct: 70 },
          functions: { total: 10, covered: 9, skipped: 0, pct: 90 },
          statements: { total: 10, covered: 8, skipped: 0, pct: 80 },
        },
      })
    );

    execFileSync(
      process.execPath,
      [
        path.join(__dirname, "buildCoverageSite.cjs"),
        "--frontend-cov",
        frontendCov,
        "--out",
        outDir,
        "--tab-out",
        tabOut,
        "--build-id",
        "42 & 43",
        "--base-url",
        "https://coverage.example.test/react-components",
        "--branch",
        'feature/<img src=x onerror=alert(1)> & "quoted"',
        "--commit",
        'a<bc&d"ef0123456',
        "--project",
        "react-components",
        "--project-name",
        "<svg onload=alert(2)> & 'quoted'",
      ],
      { stdio: "pipe" }
    );

    const hostedHtml = fs.readFileSync(path.join(outDir, "index.html"), "utf8");
    const tabHtml = fs.readFileSync(path.join(tabOut, "index.html"), "utf8");

    for (const html of [hostedHtml, tabHtml]) {
      assert.match(html, /Build 42 &amp; 43/);
      assert.match(html, /branch <code>feature\/&lt;img src=x onerror=alert\(1\)&gt; &amp; &quot;quoted&quot;<\/code>/);
      assert.match(html, /commit <code>a&lt;bc&amp;d&quot;e<\/code>/);
      assert.doesNotMatch(html, /<img src=x onerror=alert\(1\)>/);
    }

    assert.match(hostedHtml, /&lt;svg onload=alert\(2\)&gt; &amp; &#39;quoted&#39;<\/a>/);
    assert.doesNotMatch(hostedHtml, /<svg onload=alert\(2\)>/);
    assert.doesNotMatch(hostedHtml, /Pipeline run|Pull request #/);
  } finally {
    fs.rmSync(workspace, { recursive: true, force: true });
  }
});

test("links a permanent master coverage page to its Azure DevOps run and merged pull request", () => {
  const workspace = fs.mkdtempSync(path.join(os.tmpdir(), "coverage-site-test-"));
  const frontendCov = path.join(workspace, "coverage");
  const outDir = path.join(workspace, "coverage-site");

  try {
    fs.mkdirSync(frontendCov, { recursive: true });
    fs.writeFileSync(path.join(frontendCov, "index.html"), "<!doctype html><title>Coverage</title>");
    fs.writeFileSync(path.join(frontendCov, "coverage-summary.json"), JSON.stringify({ total: {} }));

    execFileSync(
      process.execPath,
      [
        path.join(__dirname, "buildCoverageSite.cjs"),
        "--frontend-cov",
        frontendCov,
        "--out",
        outDir,
        "--build-id",
        "7175",
        "--collection-url",
        "https://dev.azure.com/LasernetGroup/",
        "--team-project",
        "Keep Frontend",
        "--repository",
        "Manage & UI",
        "--source-version-message",
        "Merge pull request 48361 from feature/coverage into master",
      ],
      { stdio: "pipe" }
    );

    const html = fs.readFileSync(path.join(outDir, "index.html"), "utf8");
    assert.match(
      html,
      /href="https:\/\/dev\.azure\.com\/LasernetGroup\/Keep%20Frontend\/_build\/results\?buildId=7175"[^>]*>Pipeline run &rarr;<\/a>/
    );
    assert.match(
      html,
      /href="https:\/\/dev\.azure\.com\/LasernetGroup\/Keep%20Frontend\/_git\/Manage%20%26%20UI\/pullrequest\/48361"[^>]*>Pull request #48361 &rarr;<\/a>/
    );
  } finally {
    fs.rmSync(workspace, { recursive: true, force: true });
  }
});
