import { describe, expect, test } from "vitest"
import type { DocumentHighlightOperator } from "components/DocumentViewer/DocumentViewer"
import { contentHighlightTerms, createPdfTextMatcher, matchPdfPages, highlightPdfSpans } from "components/DocumentViewer/HighlightText"

const highlightPdfText = (text: string, terms: string[]) => createPdfTextMatcher(terms).highlight(text)
const countHighlightMatches = (text: string, terms: string[]) => createPdfTextMatcher(terms).count(text)

describe("PDF search highlights", () => {
  test("normalizes and deduplicates words without interpreting search operators", () => {
    expect(contentHighlightTerms("PENSION pension, café OR 123")).toEqual(["pension", "café", "or", "123"])
    expect(contentHighlightTerms()).toEqual([])
    expect(contentHighlightTerms(".* []")).toEqual([])
  })

  test("highlights whole words, ignoring case, not substrings", () => {
    expect(highlightPdfText("Pension pensioner pension.", ["pension"])).toBe("<mark>Pension</mark> pensioner <mark>pension</mark>.")
  })

  test("matches Unicode words while preserving original text", () => {
    expect(highlightPdfText("Cafe\u0301 CAFÉ", ["café"])).toBe("<mark>Cafe\u0301</mark> <mark>CAFÉ</mark>")
  })

  test("escapes all PDF text before returning HTML", () => {
    expect(highlightPdfText("<img src=\"x\" onerror='bad'> & pension", ["pension"])).toBe(
      "&lt;img src=&quot;x&quot; onerror=&#39;bad&#39;&gt; &amp; <mark>pension</mark>",
    )
    expect(highlightPdfText("<script>", [])).toBe("&lt;script&gt;")
  })

  test("query characters are never inserted as markup or executable expressions", () => {
    expect(highlightPdfText("pension", [".*"])).toBe("pension")
    expect(highlightPdfText("safe", ["<img>"])).toBe("safe")
  })

  test("reuses the matcher without retaining state from previous fragments", () => {
    const matcher = createPdfTextMatcher(["CAFÉ", "pension"])
    expect(matcher.count("café pension")).toBe(2)
    expect(matcher.highlight("<café>")).toBe("&lt;<mark>café</mark>&gt;")
    expect(matcher.count("absent")).toBe(0)
    expect(matcher.highlight("pension")).toBe("<mark>pension</mark>")
    expect(matcher.count("café pension")).toBe(2)
  })

  test("counts matches in step with the words it would mark", () => {
    // One count per <mark>: whole words, case-insensitive, not substrings.
    expect(countHighlightMatches("Pension pensioner pension.", ["pension"])).toBe(2)
    expect(countHighlightMatches("Café CAFÉ", ["café"])).toBe(2)
    expect(countHighlightMatches("overdue payment", ["overdue", "payment"])).toBe(2)
    expect(countHighlightMatches("nothing here", ["pension"])).toBe(0)
    expect(countHighlightMatches("pension", [])).toBe(0)
  })
})

describe("operator-aware PDF matches", () => {
  const phrase = "EXACT_PHRASE"

  test("preserves repeated phrase words and requires adjacency and order", () => {
    expect(contentHighlightTerms("Very very good", phrase)).toEqual(["very", "very", "good"])
    const matcher = createPdfTextMatcher(["very", "very", "good"], phrase)
    expect(matcher.highlight("very good; VERY, very good; good very very")).toBe("very good; <mark>VERY, very good</mark>; good very very")
    expect(matcher.count("very good; very very good")).toBe(1)
  })

  test.each<DocumentHighlightOperator>(["ALL_WORDS", "ANY_WORD"])("%s highlights each matching whole word", (operator) => {
    expect(createPdfTextMatcher(["pension", "payment"], operator).highlight("payment then pension")).toBe("<mark>payment</mark> then <mark>pension</mark>")
  })

  test("counts a phrase spanning fragments and pages once and maps every part to that match", () => {
    const result = matchPdfPages(
      [["other pension", "payment"], ["pension"], ["payment pension extra payment"]],
      createPdfTextMatcher(["pension", "payment"], phrase),
    )
    expect(result.counts).toEqual([1, 1, 0])
    expect(highlightPdfSpans("other pension", result.highlights[0][0])).toBe('other <mark data-pdf-match="0">pension</mark>')
    expect(highlightPdfSpans("payment", result.highlights[0][1])).toBe('<mark data-pdf-match="0">payment</mark>')
    expect(highlightPdfSpans("payment pension extra payment", result.highlights[2][0])).toBe('<mark data-pdf-match="1">payment</mark> pension extra payment')
  })

  test("retains HTML escaping and Unicode normalization across phrase fragments", () => {
    const result = matchPdfPages([["<Cafe\u0301", "PAYMENT> &"]], createPdfTextMatcher(["café", "payment"], phrase))
    expect(result.counts).toEqual([1])
    expect(highlightPdfSpans("<Cafe\u0301", result.highlights[0][0])).toBe('&lt;<mark data-pdf-match="0">Cafe\u0301</mark>')
    expect(highlightPdfSpans("PAYMENT> &", result.highlights[0][1])).toBe('<mark data-pdf-match="0">PAYMENT</mark>&gt; &amp;')
  })
})
