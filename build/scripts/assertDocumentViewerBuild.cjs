const assert = require("node:assert/strict")
const { readdirSync, readFileSync } = require("node:fs")
const { join, resolve } = require("node:path")

const repositoryRoot = resolve(__dirname, "../..")
const distributionRoot = join(repositoryRoot, "dist")
const packageJson = JSON.parse(readFileSync(join(repositoryRoot, "package.json"), "utf8"))
const chunks = readdirSync(distributionRoot).filter((name) => /^configurePdfWorker-.+\.(?:js|cjs)$/.test(name))

assert.deepEqual(packageJson.dependencies["pdfjs-dist"], "5.4.296", "PDF.js must remain version-matched with React-PDF 10.4.1")
assert.deepEqual(packageJson.dependencies["react-pdf"], "10.4.1", "React-PDF must remain on the approved version")
assert.equal(chunks.length, 2, "The ESM and CommonJS builds must each contain the packaged PDF worker")

for (const chunk of chunks) {
  const contents = readFileSync(join(distributionRoot, chunk), "utf8")
  assert.match(contents, /data:text\/javascript;base64,/, `${chunk} must embed the PDF worker`)
  assert.doesNotMatch(contents, /import\.meta\.url|\{\}\.url/, `${chunk} contains a worker URL that is invalid in its module format`)
}

assert.match(
  readFileSync(join(distributionRoot, "lib/main.d.ts"), "utf8"),
  /DocumentViewerProps[\s\S]+getPdfPage[\s\S]+renderPageAtScale[\s\S]+PdfPage/,
  "The public declarations must expose DocumentViewer and its PDF helpers",
)
assert.ok(packageJson.exports["./DocumentViewer.css"], "DocumentViewer.css must be publicly exported")

assert.match(
  readFileSync(join(distributionRoot, "lib/components/DocumentViewer/DocumentViewer.css"), "utf8"),
  /\.textLayer\s*\{/,
  "The public viewer stylesheet must include PDF text-layer positioning for selection and highlights",
)
