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
import { ZoomControls } from "components/DocumentViewer/ZoomControls"

configurePdfWorker()

type PdfViewerProps = Pick<DocumentViewerProps, "data" | "highlightTerms" | "highlightOperator" | "paging"> & {
  width: number
  onLoadError?: (error: Error) => void
  onLoadSuccess?: DocumentViewerProps["onPdfLoadSuccess"]
}

/**
 * PDF preview with lazy page rendering, zoom, pagination, and search-match navigation.
 * A new Blob resets zoom, internal page position, and search state. Controls are disabled while
 * the initial page renders or after loading fails; highlight extraction errors are reported separately.
 *
 * @param width - Fallback viewport width in pixels. Non-positive values render no preview.
 * @param onLoadError - Handles PDF source/load/initial-page-render errors instead of the default error toast.
 * @param onLoadSuccess - Reports the page count when metadata loads, before the initial page renders.
 * @param paging - Render only the parent-selected page; buttons and search navigation request selection changes.
 */
export const PdfViewer: FC<PdfViewerProps> = ({
  data,
  width,
  onLoadError: onPdfLoadError,
  onLoadSuccess: onPdfLoadSuccess,
  highlightTerms,
  highlightOperator,
  paging,
}) => {
  const { toast } = useToast()
  const [showHighlights, setShowHighlights] = useState(true)
  const hasHighlightTerms = !!highlightTerms?.length
  const highlighting = showHighlights && hasHighlightTerms
  const termsKey = contentHighlightTerms(highlightTerms?.join(" "), highlightOperator).join(" ")
  const textMatcher = useMemo(() => createPdfTextMatcher(termsKey.split(" "), highlightOperator), [termsKey, highlightOperator])

  const [initialPageReady, setInitialPageReady] = useState(false)
  const [loadFailed, setLoadFailed] = useState(false)
  const loading = !initialPageReady && !loadFailed
  const [key, setKey] = useState(0)
  const [pdfZoom, setPdfZoom] = useState(1)
  const pdfViewport = useRef<HTMLDivElement>(null)
  const [viewportWidth, setViewportWidth] = useState(width)
  const pagingRef = useRef(paging)
  const loadedData = useRef<Blob | null>(null)

  // Keep navigation stable so recreating the paging object cannot repeat search-match navigation.
  useLayoutEffect(() => {
    pagingRef.current = paging
  }, [paging])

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
    setInitialPageReady(false)
    loadedData.current = null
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
  const [internalPageNumber, setPageNumber] = useState<number>(1)
  const requestedPage = paging?.pageNumber
  const normalisedPage = paging && Number.isFinite(paging.pageNumber) ? Math.trunc(paging.pageNumber) : 1
  const pageNumber = paging ? Math.max(1, Math.min(pageCount || 1, normalisedPage)) : internalPageNumber
  const lastCorrection = useRef<{ data: Blob; requested: number; corrected: number } | null>(null)

  useEffect(() => {
    const controlledPaging = pagingRef.current
    if (!controlledPaging) {
      lastCorrection.current = null
      return
    }

    if (pageCount === 0 || loadedData.current !== data) return

    if (requestedPage === pageNumber) {
      lastCorrection.current = null
      return
    }

    const previous = lastCorrection.current
    if (previous?.data === data && Object.is(previous.requested, requestedPage) && previous.corrected === pageNumber) return

    lastCorrection.current = { data, requested: controlledPaging.pageNumber, corrected: pageNumber }
    controlledPaging.onPageNumberChange(pageNumber)
  }, [data, pageCount, requestedPage, pageNumber])

  useLayoutEffect(() => {
    if (paging && pdfViewport.current) {
      pdfViewport.current.scrollTop = 0
    }
  }, [paging !== undefined, pageNumber])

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

  const navigateToPage = useCallback((target: number) => {
    if (pagingRef.current) {
      pagingRef.current.onPageNumberChange(target)
      return
    }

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
    navigateToPage(newPageNum <= pageCount ? newPageNum : pageCount)
  }

  const decrement = () => {
    const newPageNum = pageNumber - 1
    navigateToPage(newPageNum >= 1 ? newPageNum : 1)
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
    if (activeMatch) {
      navigateToPage(activeMatch.page)
    }
  }, [activeMatch, navigateToPage])

  const goToPreviousMatch = () => setCurrentMatch((match) => Math.max(1, match - 1))
  const goToNextMatch = () => setCurrentMatch((match) => Math.min(totalMatches, match + 1))

  // Keep the loaded PDF authoritative for page bounds, including after scanned pages are removed.
  const runPdfLoadSuccess = (pdf: PDFDocumentProxy): void => {
    loadedData.current = data
    setPdfDocument(pdf)
    setPageCount(pdf.numPages)
    setPageNumber(1)
    onPdfLoadSuccess?.({ pageCount: pdf.numPages })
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
  const visiblePages = paging ? (pageCount > 0 ? [pageNumber] : []) : Array.from({ length: pageCount || 1 }, (_, index) => index + 1)

  const matchLabel = (() => {
    if (matchCountFailed) return "Unable to count matches"
    if (!matchesCounted) return "Searching…"
    if (totalMatches === 0) return "No matches"
    if (currentMatch > 0) return `Match ${currentMatch} of ${totalMatches}`

    return `${totalMatches} ${totalMatches === 1 ? "match" : "matches"}`
  })()

  return (
    <Flex align={"center"} direction={"column"} className={classes.pdfLayout}>
      <Group className={classes.toolbar} role="toolbar" aria-label="PDF controls" justify={"space-between"}>
        <Group gap={0} wrap="nowrap" aria-label="PDF pagination">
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
            {pageCount > 0 ? `Page ${pageNumber} of ${pageCount}` : "Page — of —"}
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
                aria-label={"Highlight search words"}
                aria-pressed={highlighting}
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
                  disabled={loading || loadFailed || !highlighting || totalMatches === 0 || currentMatch <= 1}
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
                  disabled={loading || loadFailed || !highlighting || totalMatches === 0 || currentMatch >= totalMatches}
                  variant="subtle"
                  size={buttonSize}
                  tooltip={"Next match"}
                  aria-label={"Next match"}
                />
              </Group>
            )}
          </Group>
        )}
        <ZoomControls
          size={buttonSize}
          zoomInFunc={() => setPdfZoom((zoom) => Math.min(2, zoom + 0.25))}
          zoomInDisabled={loading || loadFailed || pdfZoom >= 2}
          zoomOutFunc={() => setPdfZoom((zoom) => Math.max(0.5, zoom - 0.25))}
          zoomOutDisabled={loading || loadFailed || pdfZoom <= 0.5}
          fitFunc={() => setPdfZoom(1)}
          fitDisabled={loading || loadFailed}
          fitText={"Fit width"}
        />
      </Group>
      {data && (
        <div
          ref={pdfViewport}
          data-testid="pdf-viewport"
          className={classes.pdfViewport}
          onScroll={paging ? undefined : updateVisiblePage}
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
            {visiblePages.map((page) => (
              <LazyPdfPage
                key={page}
                pageNumber={page}
                onRenderSuccess={paging || page === 1 ? () => setInitialPageReady(true) : undefined}
                onRenderError={paging || page === 1 ? runPdfLoadError : undefined}
                width={viewportWidth * pdfZoom}
                active={pageNumber === page}
                scrollRoot={pdfViewport}
                activeMatchIndex={activeMatch?.page === page ? currentMatch - 1 : undefined}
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
