import { FC, lazy, Suspense, useLayoutEffect, useRef, useState } from "react"
import { Stack } from "@mantine/core"
import { MessageBox } from "../MessageBox/MessageBox"
import "react-pdf/dist/Page/TextLayer.css"
import classes from "./DocumentViewer.module.css"
import { DocumentLoading } from "./DocumentLoading"
import { MarkupViewer } from "./MarkupViewer"
import { ImageViewer } from "components/DocumentViewer/ImageViewer"
import { XmlViewer } from "components/DocumentViewer/XmlViewer"

const PdfViewer = lazy(() => import("./PdfViewer").then(({ PdfViewer: Component }) => ({ default: Component })))

/** Search semantics shared with consumer applications, without an SDK dependency. */
export type DocumentHighlightOperator = "ALL_WORDS" | "ANY_WORD" | "EXACT_PHRASE"

export type DocumentViewerPagingProps = {
  /** One-based PDF page number. Invalid values are normalised and clamped after loading. */
  pageNumber: number
  /** Receives navigation requests and corrections to invalid page numbers. */
  onPageNumberChange: (pageNumber: number) => void
}

export type DocumentViewerProps = {
  data: Blob
  contentType: string
  highlightTerms?: readonly string[]
  highlightOperator?: DocumentHighlightOperator
  onPdfLoadError?: (error: Error) => void
  onPdfLoadSuccess?: (document: { pageCount: number }) => void
  paging?: DocumentViewerPagingProps
}

type DocumentKind = "pdf" | "image" | "html" | "svg" | "xml" | "other"

function documentKind(contentType: string): DocumentKind {
  const mimeType = contentType.split(";", 1)[0].trim().toLowerCase()
  switch (mimeType) {
    case "application/pdf":
      return "pdf"
    case "text/html":
      return "html"
    case "image/svg+xml":
      return "svg"
    case "text/xml":
    case "application/xml":
      return "xml"
    case "image/png":
    case "image/jpg":
    case "image/jpeg":
    case "image/gif":
    case "image/x-icon":
    case "image/vnd.microsoft.icon":
      return "image"
    default:
      return mimeType.endsWith("+xml") ? "xml" : "other"
  }
}

/**
 * Responsive document preview for PDF, raster images, HTML, SVG, and XML.
 * PDFs load lazily and support zoom, continuous scrolling, and optional text highlighting.
 * Images fit the available width on load and resize, without upscaling.
 * Tall images start at the top; shorter images are vertically centered.
 * Wheel and trackpad scrolling pan the image; toolbar controls provide zoom.
 * Manual zoom can exceed native size; replacing the Blob resets image zoom.
 * Unsupported MIME types show a fallback message. Image object URLs and resize observers
 * are released when their preview is replaced or unmounted.
 *
 * @param data - Document bytes. Replace the Blob to open a different document.
 * @param contentType - MIME type used to select the preview; parameters such as charset are ignored.
 * @param highlightTerms - PDF words to highlight. Exact phrases preserve their order and repeated words.
 * @param highlightOperator - Defaults to whole-word highlighting; exact phrases can span text fragments and pages.
 * @param onPdfLoadError - Handles PDF source/load/render errors; overrides the default error toast.
 * @param onPdfLoadSuccess - Called when PDF metadata loads, before the first page necessarily finishes rendering.
 * @param paging - PDF-only controlled single-page preview. Omit for continuous scrolling and internal navigation.
 * The parent owns selection, including across Blob replacements. Loaded PDF bounds determine corrections:
 * non-finite values become 1; fractions are truncated; values are clamped to 1…pageCount and reported once.
 * Scrolling within the selected page remains available when it exceeds the viewport.
 */
export const DocumentViewer: FC<DocumentViewerProps> = ({ contentType, data, onPdfLoadError, onPdfLoadSuccess, highlightTerms, highlightOperator, paging }) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const kind = documentKind(contentType)

  useLayoutEffect(() => {
    const container = containerRef.current
    if (!container) return

    const updateWidth = (nextWidth: number) => setWidth(Math.max(0, Math.floor(nextWidth)))
    updateWidth(container.getBoundingClientRect().width || container.clientWidth)
    const observer = new ResizeObserver(([entry]) => updateWidth(entry.contentRect.width))
    observer.observe(container)
    return () => observer.disconnect()
  }, [])

  let preview
  if (kind === "image") preview = <ImageViewer data={data} />
  else if (kind === "html" || kind === "svg") preview = <MarkupViewer blob={data} contentType={contentType.split(";", 1)[0]} />
  else if (kind === "xml") preview = <XmlViewer blob={data} />
  else if (kind === "pdf") {
    preview = (
      <Suspense fallback={<DocumentLoading />}>
        <PdfViewer
          highlightTerms={highlightTerms}
          highlightOperator={highlightOperator}
          data={data}
          onLoadError={onPdfLoadError}
          onLoadSuccess={onPdfLoadSuccess}
          paging={paging}
          width={width}
        />
      </Suspense>
    )
  } else {
    preview = (
      <Stack align="center" justify="center" h={"100%"}>
        <MessageBox title="No Preview Available">No preview is available for files of this type.</MessageBox>
      </Stack>
    )
  }

  return (
    <div className={classes.viewer} data-testid="document-preview" ref={containerRef}>
      {preview}
    </div>
  )
}
