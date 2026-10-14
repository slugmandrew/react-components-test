import { ReactElement, RefObject, useCallback, useEffect, useRef, useState } from "react"
import { Page } from "react-pdf"
import classes from "./DocumentViewer.module.css"

type Props = {
  onRenderSuccess?: () => void
  onRenderError?: (error: Error) => void
  pageNumber: number
  width: number
  active: boolean
  scrollRoot: RefObject<HTMLDivElement | null>
  activeMatchIndex?: number
  highlighting: boolean
  renderText: (item: { str: string; itemIndex: number; pageNumber: number }) => string
}

export function LazyPdfPage({
  pageNumber,
  width,
  active,
  scrollRoot,
  activeMatchIndex,
  highlighting,
  renderText,
  onRenderSuccess,
  onRenderError,
}: Props): ReactElement {
  const placeholder = useRef<HTMLDivElement>(null)
  const [nearViewport, setNearViewport] = useState(false)
  // Keep the measured aspect ratio when unloading a canvas; unknown pages start at A4.
  const [aspectRatio, setAspectRatio] = useState(Math.SQRT2)

  useEffect(() => {
    if (!placeholder.current || !scrollRoot.current || typeof IntersectionObserver === "undefined") return
    const observer = new IntersectionObserver(([entry]) => setNearViewport(entry.isIntersecting), {
      root: scrollRoot.current,
      rootMargin: "600px 0px",
    })
    observer.observe(placeholder.current)
    return () => observer.disconnect()
  }, [scrollRoot])

  // The page owns its text layer: focus immediately if ready, or when rendering finishes.
  // This also restores the active mark after zooming or lazily remounting a page.
  const focusMatch = useCallback(() => {
    const page = placeholder.current
    if (!page) return
    page.querySelectorAll(`mark.${classes.activeMatch}`).forEach((mark) => mark.classList.remove(classes.activeMatch))
    if (activeMatchIndex === undefined) return
    const marks = page.querySelectorAll<HTMLElement>('mark[data-pdf-match="' + activeMatchIndex + '"]')
    marks.forEach((mark) => mark.classList.add(classes.activeMatch))
    marks[0]?.scrollIntoView({ block: "center" })
  }, [activeMatchIndex])

  useEffect(focusMatch, [focusMatch])

  return (
    <div
      ref={placeholder}
      data-pdf-page={pageNumber}
      className={classes.pdfPageSlot}
      style={{ width, height: width * aspectRatio }}
      aria-label={`PDF page ${pageNumber}`}>
      {active || nearViewport ? (
        <Page
          className={classes.highlightedPage}
          pageNumber={pageNumber}
          width={width}
          renderMode="canvas"
          renderAnnotationLayer={false}
          renderTextLayer
          customTextRenderer={highlighting ? renderText : undefined}
          onRenderTextLayerSuccess={focusMatch}
          loading={onRenderSuccess ? null : `Loading page ${pageNumber}…`}
          onRenderSuccess={onRenderSuccess}
          onRenderError={onRenderError}
          onLoadError={onRenderError}
          onLoadSuccess={(page) => {
            const viewport = page.getViewport({ scale: 1 })
            setAspectRatio(viewport.height / viewport.width)
          }}
        />
      ) : (
        <span className={classes.pdfPagePlaceholder}>Page {pageNumber}</span>
      )}
    </div>
  )
}
