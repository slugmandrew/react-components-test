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
assert.equal(packageJson.exports["./DocumentViewer.css"], "./styles/DocumentViewer.css", "Expose one stylesheet for the complete viewer")
assert.ok(packageJson.files.includes("styles"), "The public viewer stylesheet must be included in the published package")
const entryStyles = readFileSync(join(repositoryRoot, packageJson.exports["./DocumentViewer.css"]), "utf8")
const styleFiles = [...entryStyles.matchAll(/@import "([^"]+)";/g)].map((match) => join(repositoryRoot, "styles", match[1]))
assert.equal(styleFiles.length, 2, "The viewer entry must import its text-layer and layout styles")
const viewerStyles = styleFiles.map((file) => readFileSync(file, "utf8")).join("\n")
assert.match(viewerStyles, /\.textLayer\s*\{/, "The public viewer stylesheet must include PDF text-layer positioning")
for (const rule of ["viewer", "pdfControls", "pdfLayout", "pdfViewport", "imageViewer", "markupFrame", "xmlPreview"]) {
  assert.match(viewerStyles, new RegExp(`\\._${rule}_[^{]+\\{`), `The public viewer stylesheet must include ${rule} layout styles`)
}
assert.match(viewerStyles, /\._pdfViewport_[^{]+\{[^}]*overflow:\s*auto/, "PDF pages must scroll inside the viewer below its toolbar")
