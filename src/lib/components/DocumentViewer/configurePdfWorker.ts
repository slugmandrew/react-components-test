import { pdfjs } from "react-pdf"
import workerSource from "pdfjs-dist/build/pdf.worker.min.mjs?url"

/** Keep PDF.js API and worker versions aligned without consumer configuration. */
export function configurePdfWorker(): void {
  pdfjs.GlobalWorkerOptions.workerSrc = workerSource
}
