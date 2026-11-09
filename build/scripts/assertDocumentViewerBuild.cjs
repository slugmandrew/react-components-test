const assert = require("node:assert/strict")
const { readdirSync, readFileSync } = require("node:fs")
const { dirname, join, resolve } = require("node:path")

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

const declarations = readFileSync(join(distributionRoot, "lib/main.d.ts"), "utf8")
for (const name of ["DocumentViewer", "DocumentViewerProps", "getPdfPage", "renderPageAtScale", "PdfPage"]) {
  assert.match(declarations, new RegExp(`\\b${name}\\b`), `The public declarations must expose ${name}`)
}
assert.equal(packageJson.exports["./DocumentViewer.css"], "./styles/DocumentViewer.css", "Expose one stylesheet for the complete viewer")
assert.ok(packageJson.files.includes("styles"), "The public viewer stylesheet must be included in the published package")
const entryStylePath = resolve(repositoryRoot, packageJson.exports["./DocumentViewer.css"])
const entryStyles = readFileSync(entryStylePath, "utf8")
const styleFiles = [...entryStyles.matchAll(/@import "([^"]+)";/g)].map((match) => resolve(dirname(entryStylePath), match[1]))

// Check the published CSS wiring, not private class names or layout declarations.
// Vite can change the number and names of split stylesheets as the viewer evolves.
const viewerStyleDirectory = join(distributionRoot, "lib/components/DocumentViewer")
const emittedStyles = readdirSync(viewerStyleDirectory)
  .filter((name) => name.endsWith(".css"))
  .map((name) => join(viewerStyleDirectory, name))
assert.ok(emittedStyles.length > 0, "The build must emit DocumentViewer styles")
for (const file of emittedStyles) {
  assert.ok(styleFiles.includes(file), `The public viewer stylesheet must import ${file}`)
}
const viewerStyles = styleFiles
  .map((file) => {
    const contents = readFileSync(file, "utf8")
    assert.ok(contents.trim(), `The public viewer stylesheet must not import an empty file: ${file}`)
    return contents
  })
  .join("\n")
assert.match(viewerStyles, /\.textLayer\s*\{/, "The public viewer stylesheet must include PDF text-layer positioning")
