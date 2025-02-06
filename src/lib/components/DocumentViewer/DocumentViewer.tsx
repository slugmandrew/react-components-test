import { FC, useCallback, useEffect, useRef, useState, PropsWithChildren } from "react"
import { Document, Page, pdfjs } from "react-pdf"
import { TransformComponent, TransformWrapper, useControls } from "react-zoom-pan-pinch"
import DOMPurify from "dompurify"
import { Box, Flex, Group } from "@mantine/core"
import { Button } from "../Button/Button"
import { Icon } from "../Icon/Icon"
import { useToast } from "../../hooks/useToast"          
import { readFileAsText } from "../../../utils/files"
import classes from "./DocumentViewer.module.css"

/**
 * Document Viewer props
 * @prop data - Blob of the file/image to be rendered
 * @prop contentType - passed data's content-type
 * @prop onPdfLoadError - pdf load error callback
 * @prop onPdfLoadSuccess - pdf load success callback
 */
type DocumentViewerProps = {
  data: Blob
  contentType: string
  onPdfLoadError?: (error: Error) => void
  onPdfLoadSuccess?: () => void
}

/**
 * File/document types
 */
const DocumentType = {
  PDF: "pdf",
  IMAGE: "image",
  HTML: "html",
  SVG: "svg",
  OTHER: "other",
}

/**
 * Helper function for formatting document types
 * @param documentType - document type string to be normalised/formatted
 */
const normaliseDocumentType: (documentType: string) => string = (documentType: string) => {
  switch (documentType.split(";")[0]) {
    case "application/pdf":
      return DocumentType.PDF
    case "text/html":
      return DocumentType.HTML
    case "image/svg+xml":
      return DocumentType.SVG
    case "image/png":
      return DocumentType.IMAGE
    case "image/jpg":
      return DocumentType.IMAGE
    case "image/jpeg":
      return DocumentType.IMAGE
    case "image/gif":
      return DocumentType.IMAGE
    case "image/x-icon":
      return DocumentType.IMAGE
    case "image/bmp":
      return DocumentType.OTHER
    case "image/tiff":
      return DocumentType.OTHER
    default:
      return DocumentType.OTHER
  }
}

/**
 * Panel that floats over preview
 */
const FloatingButtonPanel: FC<PropsWithChildren> = ({ children }) => <Box className={classes.floatingButtonPanel}>{children}</Box>

/**
 * Image controls component
 */
const ImageControls: FC<{ previewWidth: number }> = ({ previewWidth }) => {
  const { zoomIn, zoomOut, resetTransform } = useControls()
  return (
    <FloatingButtonPanel>
      <Button onClick={() => zoomOut(0.2)} rightIcon={"minus"} variant="subtle" size={"xs"} />
      {previewWidth > 300 && (
        <Button onClick={() => resetTransform()} leftIcon={"magnifying-glass"} variant="subtle" size={"xs"}>
          <span style={{ color: "var(--mantine-color-dark-9)", fontSize: "12px", fontWeight: 700 }}>Original Size</span>
        </Button>
      )}
      {previewWidth <= 300 && (
        <Button onClick={() => resetTransform()} variant="subtle" size={"xs"}>
          <Icon name={"magnifying-glass"} size={"sm"} />
        </Button>
      )}
      <Button onClick={() => zoomIn(0.2)} leftIcon={"plus"} variant="subtle" size={"xs"} />
    </FloatingButtonPanel>
  )
}

/**
 * Image viewer component
 * @param data - image data to be rendered
 * @param previewWidth - width of image preview
 * @param previewHeight - height of image preview
 */
const ImageViewer: FC<{ data?: string; previewWidth: number; previewHeight: number }> = ({ data, previewWidth, previewHeight }) => {
  return (
    <TransformWrapper wheel={{ disabled: true }} minScale={0.5} centerOnInit centerZoomedOut limitToBounds={true}>
      <TransformComponent wrapperStyle={{ width: previewWidth, height: previewHeight, display: "block" }}>
        <img src={data} alt={"a preview of the document"} />
      </TransformComponent>
      {/* Controls have to be rendered inside TransformWrapper */}
      <ImageControls previewWidth={previewWidth} />
    </TransformWrapper>
  )
}

/**
 * Helper component for rendering markup files (HTML, HTM, SVG, etc)
 * Uses <iframe> to create a new browser context to stop any styles affecting the parent page
 * @param blob - raw file data returned from server to be rendered
 * @param contentType - content type of file
 * @param previewWidth - passed intended width of the preview
 */
export const MarkupViewer: FC<{ blob: Blob; contentType: string; previewWidth: string | number }> = ({ blob, contentType, previewWidth }) => {
  const [markup, setMarkup] = useState<string>("")
  const [iframeHeight, setIframeHeight] = useState<number>(0)
  const iframeRef = useRef<HTMLIFrameElement>(null)

  /** Read blob as text ready for sanitization */
  readFileAsText(blob as File)
    .then((data) => setMarkup(data))
    .catch((error) => console.log(error))

  /** On markup change, rewrite and sanitize iframe contents and set new iframe height */
  useEffect(() => {
    const iframeDoc = iframeRef.current?.contentWindow?.document
    if (iframeDoc) {
      iframeDoc.open(contentType, "replace")
      iframeDoc.write(
        DOMPurify.sanitize(markup, {
          WHOLE_DOCUMENT: true,
          SANITIZE_NAMED_PROPS: true,
          FORBID_CONTENTS: ["a", "button", "input"],
          FORBID_ATTR: ["href", "xlink:href", "type"],
          FORBID_TAGS: ["script"],
        }),
      )
      iframeDoc.close()
      setIframeHeight(iframeDoc.documentElement.scrollHeight)
    }
  }, [markup, contentType])

  return (
    <div style={{ width: previewWidth }}>
      <iframe title="markup-viewer-iframe" ref={iframeRef} src="about:blank" width="100%" height={iframeHeight} sandbox="allow-same-origin" scrolling="no" />
    </div>
  )
}

/**
 * Document Viewer component used for rendering document/image files of various types.
 *
 * Note: It is expected that a **local** copy of the **pdf "worker" file** required by react-pdf is
 * located at: **"/static/js/pdf.worker.min.mjs"**, in the consuming project. If this is not the location of
 * the worker source file, then the **"pdfWorkerSrcPath"** parameter must be overridden in the global library
 * configuration with the correct source path location.
 */
export const DocumentViewer: FC<DocumentViewerProps> = ({ contentType, data, onPdfLoadError, onPdfLoadSuccess }) => {
  const { toast } = useToast()

  /**
   * Set the required worker source location - passed from consuming app configuration override, otherwise uses the
   * source path location from the default shared-components library configuration
   * @see https://github.com/wojtekmaj/react-pdf/blob/v5.2.0/README.md#standard-browserify-and-others (ES6 module reference breaks Jest)
   */
  console.log("Shared components config overrides applied")
  pdfjs.GlobalWorkerOptions.workerSrc = "/static/js/pdf.worker.min.mjs"

  // PDF Controls
  const [pageCount, setPageCount] = useState<number>(0)
  const [pageNumber, setPageNumber] = useState<number>(1)

  // Resizing
  const bodyRef = useRef<HTMLDivElement>(null) // Reference the underlying div to resize the viewer
  const [previewWidth, setPreviewWidth] = useState<number>(500)
  const [previewHeight, setPreviewHeight] = useState<number>(500)

  const increment = () => {
    const newPageNum = pageNumber + 1
    // if we go past the last page, don't.
    setPageNumber(newPageNum <= pageCount ? newPageNum : pageCount)
  }

  const decrement = () => {
    const newPageNum = pageNumber - 1
    // if we go past the first page, don't.
    setPageNumber(newPageNum >= 1 ? newPageNum : 1)
  }

  // When we successfully load a PDF, set the page count and reset the page number, optionally calling a custom success function
  const runPdfLoadSuccess = ({ numPages }: { numPages: number }): void => {
    setPageCount(numPages)
    setPageNumber(1)
    resize()
    // if there was a success callback, also call it
    onPdfLoadSuccess && onPdfLoadSuccess()
  }

  // When we fail to load a PDF, show a notification or call a custom error function
  const runPdfLoadError = (error: Error): void => {
    onPdfLoadError
      ? onPdfLoadError(error)
      : toast({
          id: `error-loading-pdf-${Date.now()}`,
          variant: "error",
          title: "Error loading PDF",
          message: "An error occurred while loading the PDF",
          timestamp: Date.now(),
        })
  }

  // Helper function to convert image ArrayBuffers to object blobs
  function convertBlobToString(data: Blob, contentType: string): string {
    const blob = new Blob([data], { type: contentType })
    return URL.createObjectURL(blob)
  }

  // Resize the preview to fit the screen, within certain bounds
  const resize = useCallback(() => {
    if (bodyRef.current) {
      const maxWidth = bodyRef.current.clientWidth
      const maxHeight = bodyRef.current.clientHeight // Assuming height is also a factor
      const decidedWidth = Math.max(300, Math.min(1000, maxWidth))
      const decidedHeight = Math.max(300, Math.min(1000, maxHeight)) // Adjust based on actual needs
      setPreviewWidth(decidedWidth)
      setPreviewHeight(decidedHeight)
    }
  }, [])

  // add resize listener on first load, for when the window is resized
  useEffect(() => {
    window.addEventListener("resize", resize)
    return () => {
      // remove resize listener
      window.removeEventListener("resize", resize)
    }
  }, [resize])

  // Run resize whenever the file changes
  useEffect(() => {
    resize()
  }, [data, resize])

  if (!contentType || !data) return null

  return (
    <div ref={bodyRef}>
      {/** If the file is a PDF */}
      {normaliseDocumentType(contentType) === DocumentType.PDF && (
        <Flex align="center" justify="center" h={"100%"} w={"100%"} style={{ flexGrow: 3 }}>
          {data && (
            <div data-testid={"pdf-page"}>
              {/** Ideally we'd put the LoadingSpinner in the loading prop, but it doesn't centralise nicely, so let's leave that to the wrapper component */}
              <Document loading={""} file={data} onLoadError={runPdfLoadError} onLoadSuccess={runPdfLoadSuccess} noData={"No preview available"}>
                <Page loading={""} renderMode={"canvas"} width={previewWidth} pageNumber={pageNumber} renderAnnotationLayer={false} renderTextLayer={false} />
              </Document>
            </div>
          )}
          {pageCount > 0 && (
            <FloatingButtonPanel>
              <Group gap={0} mah={"30px"} align={"center"}>
                <Button onClick={decrement} rightIcon={"arrow-left"} disabled={pageCount === 1 || pageNumber === 1} variant="subtle" size={"xs"} />
                {previewWidth > 300 && (
                  <span
                    style={{
                      color: "var(--mantine-color-dark-9)",
                      height: "30px",
                      fontSize: "12px",
                      fontWeight: 700,
                      lineHeight: "30px",
                      display: "inline-block",
                      width: "100px",
                      textAlign: "center",
                    }}>
                    Page {pageNumber} of {pageCount}
                  </span>
                )}
                <Button onClick={increment} leftIcon={"arrow-right"} disabled={pageNumber === pageCount} variant="subtle" size={"xs"} />
              </Group>
            </FloatingButtonPanel>
          )}
        </Flex>
      )}
      {/** If the file is HTML or SVG */}
      {(normaliseDocumentType(contentType) === DocumentType.HTML || normaliseDocumentType(contentType) === DocumentType.SVG) && (
        <Flex align="center" justify="center" h={"100%"} w={"100%"} style={{ flexGrow: 3 }}>
          <MarkupViewer blob={data} contentType={contentType} previewWidth={previewWidth} />
        </Flex>
      )}
      {/** If the file is an image */}
      {normaliseDocumentType(contentType) === DocumentType.IMAGE && (
        <Flex align="center" justify="center" h={"100%"} w={"100%"} style={{ flexGrow: 3 }}>
          <ImageViewer data={convertBlobToString(data, contentType)} previewWidth={previewWidth} previewHeight={previewHeight} />
        </Flex>
      )}
      {/** Any other type we can't render */}
      {normaliseDocumentType(contentType) === DocumentType.OTHER && (
        <Flex align="center" justify="center" h={"100%"} w={"100%"} style={{ flexGrow: 3, fontStyle: "italic" }}>
          No preview is available for files of this type
        </Flex>
      )}
    </div>
  )
}
