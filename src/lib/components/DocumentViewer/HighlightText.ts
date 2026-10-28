import { DocumentHighlightOperator } from "./DocumentViewer"

/** Normalize search words; exact phrases preserve order and duplicates. PDF.js and database word breakers may differ. */
export function contentHighlightTerms(query?: string, operator?: DocumentHighlightOperator): string[] {
  const words =
    query
      ?.normalize("NFC")
      .toLowerCase()
      .match(/[\p{L}\p{N}\p{M}]+/gu) ?? []
  return operator === "EXACT_PHRASE" ? words : [...new Set(words)]
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;")
}

type Span = { start: number; end: number }
export type PdfHighlightSpan = Span & { match: number }
export type PdfPageHighlights = PdfHighlightSpan[][]

/** Escape extracted text and add marks for ordered, non-overlapping spans with document-wide match IDs. */
export function highlightPdfSpans(text: string, spans: readonly PdfHighlightSpan[]): string {
  let end = 0
  let html = ""
  for (const span of spans) {
    html += escapeHtml(text.slice(end, span.start)) + '<mark data-pdf-match="' + span.match + '">' + escapeHtml(text.slice(span.start, span.end)) + "</mark>"
    end = span.end
  }
  return html + escapeHtml(text.slice(end))
}

export type PdfTextMatcher = {
  count: (text: string) => number
  highlight: (text: string) => string
  spans: (text: string) => Span[]
}

/** Counting and rendering share the same whole-word / ordered-phrase matcher. */
export function createPdfTextMatcher(terms: readonly string[], operator?: DocumentHighlightOperator): PdfTextMatcher {
  const phrase = terms.flatMap((term) => contentHighlightTerms(term, "EXACT_PHRASE"))
  const words = new Set(phrase)
  const exactPhrase = operator === "EXACT_PHRASE"
  function spans(text: string): Span[] {
    if (!words.size) return []
    const result: Span[] = []
    const window: { word: string; start: number; end: number }[] = []
    for (const token of text.matchAll(/[\p{L}\p{N}\p{M}]+/gu)) {
      const word = token[0].normalize("NFC").toLowerCase()
      const span = { start: token.index, end: token.index + token[0].length }
      if (!exactPhrase) {
        if (words.has(word)) result.push(span)
        continue
      }
      window.push({ word, ...span })
      if (window.length > phrase.length) window.shift()
      if (window.length === phrase.length && phrase.every((term, i) => window[i].word === term)) {
        result.push({ start: window[0].start, end: span.end })
        window.length = 0 // Non-overlapping occurrences, each one navigable.
      }
    }
    return result
  }
  return {
    spans,
    count: (text) => spans(text).length,
    highlight(text) {
      let end = 0
      let html = ""
      for (const span of spans(text)) {
        html += escapeHtml(text.slice(end, span.start)) + "<mark>" + escapeHtml(text.slice(span.start, span.end)) + "</mark>"
        end = span.end
      }
      return html + escapeHtml(text.slice(end))
    },
  }
}

/** Join extraction fragments/pages before matching, then map spans back onto the text layer.
 * Separators preserve word boundaries; words split inside a PDF.js fragment boundary remain a limitation.
 */
export function matchPdfPages(pages: readonly (readonly string[])[], matcher: PdfTextMatcher): { counts: number[]; highlights: PdfPageHighlights[] } {
  const fragments: { page: number; item: number; start: number; end: number }[] = []
  let offset = 0
  const text: string[] = []
  const highlights: PdfPageHighlights[] = pages.map((items, page) =>
    items.map((str, item) => {
      fragments.push({ page, item, start: offset, end: offset + str.length })
      text.push(str)
      offset += str.length + 1
      return []
    }),
  )
  const counts = pages.map(() => 0)
  let fragmentIndex = 0
  matcher.spans(text.join(" ")).forEach((span, match) => {
    while (fragmentIndex < fragments.length && fragments[fragmentIndex].end <= span.start) fragmentIndex++
    const first = fragments[fragmentIndex]
    if (!first) return
    counts[first.page]++
    for (let i = fragmentIndex; i < fragments.length && fragments[i].start < span.end; i++) {
      const fragment = fragments[i]
      const start = Math.max(span.start, fragment.start) - fragment.start
      const end = Math.min(span.end, fragment.end) - fragment.start
      if (end > start) highlights[fragment.page][fragment.item].push({ start, end, match })
    }
  })
  return { counts, highlights }
}
