import type { PDFPageProxy } from "pdfjs-dist/types/src/display/api"

export type PdfPage = Pick<PDFPageProxy, "getViewport" | "render">

/** Load one page from a PDF file. */
export async function getPdfPage(file: File, page = 1): Promise<PdfPage> {
  const [{ pdfjs }, { configurePdfWorker }] = await Promise.all([import("react-pdf"), import("./configurePdfWorker")])
  configurePdfWorker()
  const data = new Uint8Array(await file.arrayBuffer())
  const document = await pdfjs.getDocument(data).promise
  return document.getPage(page)
}

/** Render a loaded PDF page to a new canvas at the requested scale. */
export async function renderPageAtScale(page: PdfPage, scale: number): Promise<HTMLCanvasElement> {
  const viewport = page.getViewport({ scale })
  const canvas = document.createElement("canvas")
  canvas.height = viewport.height
  canvas.width = viewport.width
  const canvasContext = canvas.getContext("2d")
  if (!canvasContext) throw new Error("Unable to create a 2D canvas context")

  await page.render({ canvas, canvasContext, viewport }).promise
  return canvas
}
