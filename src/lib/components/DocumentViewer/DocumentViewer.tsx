import { FC, lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { Box, Group, Stack, UnstyledButton } from "@mantine/core"
import { TransformComponent, TransformWrapper, useControls, useTransformComponent, useTransformInit } from "react-zoom-pan-pinch"
import { ActionIcon } from "../ActionIcon/ActionIcon"
import { MessageBox } from "../MessageBox/MessageBox"
import "react-pdf/dist/Page/TextLayer.css"
import classes from "./DocumentViewer.module.css"
import { DocumentLoading } from "./DocumentLoading"
import { MarkupViewer, XmlViewer } from "./MarkupViewer"
import { FormpipeSize } from "../../../global/types"

const PdfViewer = lazy(() => import("./PdfViewer").then(({ PdfViewer: Component }) => ({ default: Component })))

/** Search semantics shared with consumer applications, without an SDK dependency. */
export type DocumentHighlightOperator = "ALL_WORDS" | "ANY_WORD" | "EXACT_PHRASE"

export type DocumentViewerProps = {
  data: Blob
  contentType: string
  highlightTerms?: readonly string[]
  highlightOperator?: DocumentHighlightOperator
  onPdfLoadError?: (error: Error) => void
  onPdfLoadSuccess?: () => void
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

type ZoomControlsProps = {
  size: FormpipeSize
  zoomOutFunc: () => void
  zoomOutDisabled?: boolean
  zoomInFunc: () => void
  zoomInDisabled?: boolean
  fitFunc: () => void
  fitDisabled?: boolean
  fitText: string
}

export const ZoomControls: FC<ZoomControlsProps> = ({
  size = "md",
  zoomInFunc,
  zoomInDisabled,
  zoomOutFunc,
  zoomOutDisabled,
  fitFunc,
  fitDisabled,
  fitText,
}) => {
  return (
    <Group gap={0} wrap="nowrap" role="group" aria-label="Zoom controls">
      <ActionIcon size={size} icon="minus" aria-label="Zoom out" tooltip="Zoom out" variant="subtle" disabled={zoomOutDisabled} onClick={zoomOutFunc} />
      <UnstyledButton className={classes.fitWidthButton} disabled={fitDisabled} onClick={fitFunc}>
        {fitText}
      </UnstyledButton>
      <ActionIcon size={size} icon="plus" aria-label="Zoom in" tooltip="Zoom in" variant="subtle" disabled={zoomInDisabled} onClick={zoomInFunc} />
    </Group>
  )
}

const imageMinScale = 0.1
const imageMaxScale = 8

const ImageControls: FC = () => {
  const { zoomIn, zoomOut, setTransform, instance } = useControls()
  const scale = useTransformComponent(({ state }) => state.scale)
  const fitFrame = useRef(0)

  const fitWidth = (animationTime = 200) => {
    const viewport = instance.wrapperComponent
    const content = instance.contentComponent
    if (!viewport || !content || !content.offsetWidth || !viewport.clientWidth) return

    const nextScale = Math.max(imageMinScale, Math.min(1, viewport.clientWidth / content.offsetWidth))
    const x = (viewport.clientWidth - content.offsetWidth * nextScale) / 2
    const y = Math.max(0, (viewport.clientHeight - content.offsetHeight * nextScale) / 2)
    void setTransform(x, y, nextScale, animationTime)
  }

  // Fit after image loading and viewport resizing, once the library has updated its bounds.
  useTransformInit(({ instance }) => {
    const viewport = instance.wrapperComponent
    const content = instance.contentComponent
    if (!viewport || !content) return

    const fit = () => {
      cancelAnimationFrame(fitFrame.current)
      fitFrame.current = requestAnimationFrame(() => {
        fitWidth(0)
      })
    }
    const observer = new ResizeObserver(fit)
    observer.observe(viewport)
    observer.observe(content)
    fit()
    return () => {
      observer.disconnect()
      cancelAnimationFrame(fitFrame.current)
    }
  })

  return (
    <Group className={classes.toolbar} justify={"center"} role={"toolbar"} aria-label={"Image controls"}>
      <ZoomControls
        size={"lg"}
        zoomOutFunc={() => zoomOut(0.2)}
        zoomOutDisabled={scale <= imageMinScale}
        zoomInFunc={() => zoomIn(0.2)}
        zoomInDisabled={scale >= imageMaxScale}
        fitFunc={() => fitWidth()}
        fitText={"Reset zoom"}
      />
    </Group>
  )
}

const ImageViewer: FC<{ data: Blob }> = ({ data }) => {
  const objectUrl = useMemo(() => URL.createObjectURL(data), [data])

  useEffect(() => {
    return () => URL.revokeObjectURL(objectUrl)
  }, [objectUrl])

  return (
    <Box className={classes.imageViewer}>
      <TransformWrapper
        key={objectUrl}
        centerZoomedOut
        limitToBounds
        minScale={imageMinScale}
        maxScale={imageMaxScale}
        wheel={{ disabled: true }}
        trackPadPanning={{ disabled: false }}>
        <ImageControls />
        <TransformComponent wrapperClass={classes.transformWrapper} contentClass={classes.transformContent}>
          <img alt={"A preview of the document"} className={classes.image} src={objectUrl} />
        </TransformComponent>
      </TransformWrapper>
    </Box>
  )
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
 */
export const DocumentViewer: FC<DocumentViewerProps> = ({ contentType, data, onPdfLoadError, onPdfLoadSuccess, highlightTerms, highlightOperator }) => {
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
