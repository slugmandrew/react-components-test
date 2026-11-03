import { FC, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { Box, Flex, Group, Switch, Text, Tooltip, UnstyledButton } from "@mantine/core"
import { Document } from "react-pdf"
import { PDFDocumentProxy } from "pdfjs-dist"
import { DocumentViewerProps } from "./DocumentViewer"
import { ActionIcon } from "../ActionIcon/ActionIcon"
import { useToast } from "../../hooks/useToast"
import { DocumentLoading } from "./DocumentLoading"
import { LazyPdfPage } from "./LazyPdfPage"
import { contentHighlightTerms, createPdfTextMatcher, highlightPdfSpans } from "./HighlightText"
import { usePdfMatchCounts } from "./usePdfMatchCounts"
import { configurePdfWorker } from "./configurePdfWorker"
import classes from "./DocumentViewer.module.css"
import { IconProps } from "components/Icon/Icon"

configurePdfWorker()

type PdfViewerProps = Pick<DocumentViewerProps, "data" | "highlightTerms" | "highlightOperator"> & {
  width: number
  onLoadError?: (error: Error) => void
  onLoadSuccess?: () => void
}

/**
 * PDF preview with lazy page rendering, zoom, pagination, and search-match navigation.
 * A new Blob resets zoom, page position, and search state. Controls are disabled while
 * the first page renders or after loading fails; highlight extraction errors are reported separately.
 *
 * @param width - Fallback viewport width in pixels. Non-positive values render no preview.
 * @param onLoadError - Handles PDF source/load/first-page-render errors instead of the default error toast.
 * @param onLoadSuccess - Called when document metadata loads; controls remain disabled until the first page renders.
 */
export const PdfViewer: FC<PdfViewerProps> = ({
  data,
  width,
  onLoadError: onPdfLoadError,
  onLoadSuccess: onPdfLoadSuccess,
  highlightTerms,
  highlightOperator,
}) => {
  const { toast } = useToast()
  const [showHighlights, setShowHighlights] = useState(true)
  const hasHighlightTerms = !!highlightTerms?.length
  const highlighting = showHighlights && hasHighlightTerms
  const termsKey = contentHighlightTerms(highlightTerms?.join(" "), highlightOperator).join(" ")
  const textMatcher = useMemo(() => createPdfTextMatcher(termsKey.split(" "), highlightOperator), [termsKey, highlightOperator])

  const [firstPageReady, setFirstPageReady] = useState(false)
  const [loadFailed, setLoadFailed] = useState(false)
  const loading = !firstPageReady && !loadFailed
  const [key, setKey] = useState(0)
  const [pdfZoom, setPdfZoom] = useState(1)
  const pdfViewport = useRef<HTMLDivElement>(null)
  const [viewportWidth, setViewportWidth] = useState(width)

  useLayoutEffect(() => {
    const viewport = pdfViewport.current
    if (!viewport) return
    const measure = () => setViewportWidth(viewport.clientWidth > 0 ? Math.floor(viewport.clientWidth) : width)
    measure()
    if (typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(measure)
    observer.observe(viewport)
    return () => observer.disconnect()
  }, [data, width])

  useLayoutEffect(() => {
    setFirstPageReady(false)
    setLoadFailed(false)
    setPdfZoom(1)
    setPageCount(0)
    setPageNumber(1)
    setPdfDocument(null)
    setCurrentMatch(0)
    if (pdfViewport.current) pdfViewport.current.scrollTop = 0
    setKey((prev) => prev + 1)
  }, [data])

  const [pageCount, setPageCount] = useState<number>(0)
  const [pageNumber, setPageNumber] = useState<number>(1)

  // Search match navigation. Counts come from the browser's own PDF text extraction so "Match X of N"
  // stays in lockstep with the <mark> elements the text layer actually renders and can be walked exactly.
  const [pdfDocument, setPdfDocument] = useState<PDFDocumentProxy | null>(null)
  const { counts: matchPageCounts, highlights, failed: matchCountFailed } = usePdfMatchCounts(pdfDocument, textMatcher, hasHighlightTerms)
  const renderHighlightedText = useCallback(
    ({ str, itemIndex, pageNumber }: { str: string; itemIndex: number; pageNumber: number }) =>
      highlights ? highlightPdfSpans(str, highlights[pageNumber - 1]?.[itemIndex] ?? []) : textMatcher.highlight(str),
    [highlights, textMatcher],
  )
  const [currentMatch, setCurrentMatch] = useState(0)
  const totalMatches = useMemo(() => (matchPageCounts ?? []).reduce((sum, count) => sum + count, 0), [matchPageCounts])
  const matchesCounted = matchPageCounts !== null

  const scrollToPage = useCallback((target: number) => {
    const viewport = pdfViewport.current
    const page = viewport?.querySelector<HTMLElement>(`[data-pdf-page="${target}"]`)
    if (viewport && page) viewport.scrollTop += page.getBoundingClientRect().top - viewport.getBoundingClientRect().top
    setPageNumber(target)
  }, [])

  const updateVisiblePage = () => {
    const viewport = pdfViewport.current
    if (!viewport) return
    const marker = viewport.getBoundingClientRect().top + Math.min(100, viewport.clientHeight / 2)
    for (const page of viewport.querySelectorAll<HTMLElement>("[data-pdf-page]")) {
      const bounds = page.getBoundingClientRect()
      if (bounds.bottom > marker) {
        setPageNumber(Number(page.dataset.pdfPage))
        break
      }
    }
  }

  const increment = () => {
    const newPageNum = pageNumber + 1
    scrollToPage(newPageNum <= pageCount ? newPageNum : pageCount)
  }

  const decrement = () => {
    const newPageNum = pageNumber - 1
    scrollToPage(newPageNum >= 1 ? newPageNum : 1)
  }

  useEffect(() => setCurrentMatch(0), [pdfDocument, textMatcher, highlighting])

  const activeMatch = useMemo(() => {
    if (currentMatch < 1 || !matchPageCounts) return undefined
    let remaining = currentMatch
    for (let index = 0; index < matchPageCounts.length; index++) {
      if (remaining <= matchPageCounts[index]) return { page: index + 1 }
      remaining -= matchPageCounts[index]
    }
    return undefined
  }, [currentMatch, matchPageCounts])

  useLayoutEffect(() => {
    if (activeMatch) scrollToPage(activeMatch.page)
  }, [activeMatch, scrollToPage])

  const goToPreviousMatch = () => setCurrentMatch((match) => Math.max(1, match - 1))
  const goToNextMatch = () => setCurrentMatch((match) => Math.min(totalMatches, match + 1))

  // When we successfully load a PDF, keep the document proxy (for match counting), set the page count and
  // reset the page number, optionally calling a custom success function
  const runPdfLoadSuccess = (pdf: PDFDocumentProxy): void => {
    setPdfDocument(pdf)
    setPageCount(pdf.numPages)
    setPageNumber(1)
    onPdfLoadSuccess?.()
  }

  // When we fail to load a PDF, show a notification or call a custom error function
  const runPdfLoadError = (error: Error): void => {
    setLoadFailed(true)
    if (onPdfLoadError) onPdfLoadError(error)
    else {
      toast({
        id: `error-loading-pdf-${Date.now()}`,
        variant: "error",
        title: "Error loading PDF",
        message: "An error occurred while loading the PDF",
        timestamp: Date.now(),
      })
    }
  }

  if (width <= 0) return null

  const buttonSize = "lg"

  const icons: IconProps[] = highlighting ? [{ name: "highlighter" }] : [{ name: "highlighter" }, { name: "slash" }]

  const matchLabel = (() => {
    if (matchCountFailed) return "Unable to count matches"
    if (!matchesCounted) return "Searching…"
    if (totalMatches === 0) return "No matches"
    if (currentMatch > 0) return `Match ${currentMatch} of ${totalMatches}`

    return `${totalMatches} ${totalMatches === 1 ? "match" : "matches"}`
  })()

  return (
    <Flex align={"center"} direction={"column"} className={classes.pdfLayout}>
      <Group className={classes.pdfControls} role="toolbar" aria-label="PDF controls" p={"sm"}>
        <Group gap={0} wrap="nowrap" aria-label="PDF pagination" className={classes.pdfSubControls}>
          <ActionIcon
            onClick={decrement}
            icon={"arrow-left"}
            disabled={loading || loadFailed || pageCount <= 1 || pageNumber === 1}
            variant="subtle"
            size={buttonSize}
            tooltip={"Previous page"}
            aria-label={"Previous page"}
          />
          <Text span className={classes.paginationText} mod={{ hover: false }}>
            {pageCount > 0 ? `${pageNumber} of ${pageCount}` : "— of —"}
          </Text>
          <ActionIcon
            onClick={increment}
            icon={"arrow-right"}
            disabled={loading || loadFailed || pageCount === 0 || pageNumber === pageCount}
            variant="subtle"
            size={buttonSize}
            tooltip={"Next page"}
            aria-label={"Next page"}
          />
        </Group>
        {!!highlightTerms?.length && (
          <Group gap="sm" wrap="nowrap">
            <Tooltip label={"Toggle highlighting"}>
              <ActionIcon
                icon={icons}
                size={"md"}
                disabled={loading || loadFailed}
                variant={highlighting ? "outline" : "subtle"}
                onClick={() => setShowHighlights(!showHighlights)}
              />
            </Tooltip>
            {!!pdfDocument && (
              <Group gap={0} wrap="nowrap" role="group" aria-label="Search matches">
                <ActionIcon
                  onClick={goToPreviousMatch}
                  icon={"angle-up"}
                  disabled={loading || loadFailed || totalMatches === 0 || currentMatch <= 1}
                  variant="subtle"
                  size={buttonSize}
                  tooltip={"Previous match"}
                  aria-label={"Previous match"}
                />
                <Text span className={classes.highlightText} mod={{ dimmed: !showHighlights }}>
                  {matchLabel}
                </Text>
                <ActionIcon
                  onClick={goToNextMatch}
                  icon={"angle-down"}
                  disabled={loading || loadFailed || totalMatches === 0 || currentMatch >= totalMatches}
                  variant="subtle"
                  size={buttonSize}
                  tooltip={"Next match"}
                  aria-label={"Next match"}
                />
              </Group>
            )}
          </Group>
        )}
        <Group gap={0} wrap="nowrap" role="group" aria-label="PDF zoom" className={classes.pdfSubControls}>
          <ActionIcon
            size={buttonSize}
            icon="minus"
            aria-label="Zoom out"
            tooltip="Zoom out"
            variant="subtle"
            disabled={loading || loadFailed || pdfZoom <= 0.5}
            onClick={() => setPdfZoom((zoom) => Math.max(0.5, zoom - 0.25))}
          />
          <UnstyledButton className={classes.fitWidthButton} disabled={loading || loadFailed} onClick={() => setPdfZoom(1)}>
            Fit width
          </UnstyledButton>
          <ActionIcon
            size={buttonSize}
            icon="plus"
            aria-label="Zoom in"
            tooltip="Zoom in"
            variant="subtle"
            disabled={loading || loadFailed || pdfZoom >= 2}
            onClick={() => setPdfZoom((zoom) => Math.min(2, zoom + 0.25))}
          />
        </Group>
      </Group>
      {data && (
        <div
          ref={pdfViewport}
          data-testid="pdf-viewport"
          className={classes.pdfViewport}
          onScroll={updateVisiblePage}
          tabIndex={0}
          role="region"
          aria-label="PDF pages"
          aria-busy={loading}>
          {loading && (
            <div className={classes.pdfLoading}>
              <DocumentLoading />
            </div>
          )}
          <Document
            key={key}
            loading={""}
            file={data}
            onLoadError={runPdfLoadError}
            onSourceError={runPdfLoadError}
            onLoadSuccess={runPdfLoadSuccess}
            noData={"No preview available"}>
            {Array.from({ length: pageCount || 1 }, (_, index) => (
              <LazyPdfPage
                key={index + 1}
                pageNumber={index + 1}
                onRenderSuccess={index === 0 ? () => setFirstPageReady(true) : undefined}
                onRenderError={index === 0 ? runPdfLoadError : undefined}
                width={viewportWidth * pdfZoom}
                active={pageNumber === index + 1}
                scrollRoot={pdfViewport}
                activeMatchIndex={activeMatch?.page === index + 1 ? currentMatch - 1 : undefined}
                highlighting={highlighting}
                renderText={renderHighlightedText}
              />
            ))}
          </Document>
        </div>
      )}
    </Flex>
  )
}
