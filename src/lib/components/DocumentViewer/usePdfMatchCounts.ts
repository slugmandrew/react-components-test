import { useEffect, useState } from "react"
import { PDFDocumentProxy } from "pdfjs-dist"
import { matchPdfPages, PdfPageHighlights, PdfTextMatcher } from "./HighlightText"

type MatchCounts = { counts: number[] | null; highlights?: PdfPageHighlights[]; failed: boolean }

/**
 * Extract PDF text one page at a time and map matches back to each text-layer fragment.
 * @param pdf Loaded PDF document, or null while loading.
 * @param matcher Shared matcher for counting and highlighting; memoize to avoid rescanning.
 * @param enabled Whether to scan. Disabling clears counts and invalidates pending results.
 * @returns Null counts while idle/scanning, per-page counts and highlights on success,
 * or failed=true on extraction errors. Cross-page phrases count on their starting page.
 * Cleanup discards stale results on dependency changes/unmount; it does not cancel PDF.js work already in flight.
 */
export function usePdfMatchCounts(pdf: PDFDocumentProxy | null, matcher: PdfTextMatcher, enabled: boolean): MatchCounts {
  const [result, setResult] = useState<MatchCounts>({ counts: null, failed: false })

  useEffect(() => {
    setResult({ counts: null, failed: false })
    if (!pdf || !enabled) return
    let cancelled = false
    async function scan(document: PDFDocumentProxy) {
      try {
        const pages: string[][] = []
        for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber++) {
          const page = await document.getPage(pageNumber)
          if (cancelled) return
          const content = await page.getTextContent()
          if (cancelled) return
          pages.push(content.items.map((item) => ("str" in item ? item.str : "")))
        }
        setResult({ ...matchPdfPages(pages, matcher), failed: false })
      } catch {
        if (!cancelled) setResult({ counts: null, failed: true })
      }
    }
    void scan(pdf)
    return () => {
      cancelled = true
    }
  }, [pdf, matcher, enabled])

  return result
}
