import { FC, useEffect, useMemo, useRef } from "react"
import { TransformComponent, TransformWrapper, useControls, useTransformComponent, useTransformInit } from "react-zoom-pan-pinch"
import { Box, Group } from "@mantine/core"
import classes from "components/DocumentViewer/DocumentViewer.module.css"

import { ZoomControls } from "components/DocumentViewer/ZoomControls"

const imageMinScale = 0.1
const imageMaxScale = 8
const imageZoomStep = 0.2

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
        zoomOutFunc={() => zoomOut(imageZoomStep)}
        zoomOutDisabled={scale <= imageMinScale}
        zoomInFunc={() => zoomIn(imageZoomStep)}
        zoomInDisabled={scale >= imageMaxScale}
        fitFunc={() => fitWidth()}
        fitText={"Reset zoom"}
      />
    </Group>
  )
}
export const ImageViewer: FC<{ data: Blob }> = ({ data }) => {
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
