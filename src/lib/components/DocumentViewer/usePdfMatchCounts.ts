import { useEffect, useState } from "react"
import type { PDFDocumentProxy } from "pdfjs-dist"
import { matchPdfPages, PdfPageHighlights, PdfTextMatcher } from "./HighlightText"

type MatchCounts = { counts: number[] | null; highlights?: PdfPageHighlights[]; failed: boolean }

/** Scan one page at a time without rendering it; discard results when the file or query changes. */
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
