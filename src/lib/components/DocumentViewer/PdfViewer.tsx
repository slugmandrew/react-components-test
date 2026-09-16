import { FC, useEffect, useState } from "react"
import { Flex, Text } from "@mantine/core"
import { Document, Page } from "react-pdf"
import { ActionIcon } from "../ActionIcon/ActionIcon"
import { useToast } from "../../hooks/useToast"
import classes from "./DocumentViewer.module.css"
import { configurePdfWorker } from "./configurePdfWorker"

configurePdfWorker()

type PdfViewerProps = {
  data: Blob
  onLoadError?: (error: Error) => void
  onLoadSuccess?: () => void
  width: number
}

export const PdfViewer: FC<PdfViewerProps> = ({ data, onLoadError, onLoadSuccess, width }) => {
  const { toast } = useToast()
  const [pageCount, setPageCount] = useState(0)
  const [pageNumber, setPageNumber] = useState(1)

  useEffect(() => {
    setPageCount(0)
    setPageNumber(1)
  }, [data])

  const handleLoadSuccess = ({ numPages }: { numPages: number }) => {
    setPageCount(numPages)
    setPageNumber(1)
    onLoadSuccess?.()
  }

  const handleLoadError = (error: Error) => {
    if (onLoadError) {
      onLoadError(error)
      return
    }

    const timestamp = Date.now()
    toast({
      id: `error-loading-pdf-${timestamp}`,
      message: "An error occurred while loading the PDF",
      timestamp,
      title: "Error loading PDF",
      variant: "error",
    })
  }

  if (width <= 0) return null

  return (
    <Flex align="center" className={classes.pdfViewer} direction="column" justify="flex-start">
      <Document file={data} loading="" noData="No preview available" onLoadError={handleLoadError} onLoadSuccess={handleLoadSuccess}>
        <Page loading="" pageNumber={pageNumber} renderAnnotationLayer={false} renderMode="canvas" renderTextLayer={false} width={width} />
      </Document>
      {pageCount > 0 && (
        <Flex className={classes.floatingButtonPanel} gap={0}>
          <ActionIcon
            aria-label="Previous page"
            disabled={pageCount === 1 || pageNumber === 1}
            icon="arrow-left"
            matchFormSize
            onClick={() => setPageNumber((current) => Math.max(1, current - 1))}
            size="sm"
            tooltip="Previous page"
            variant="subtle"
          />
          <Text className={classes.centralText} span>
            Page {pageNumber} of {pageCount}
          </Text>
          <ActionIcon
            aria-label="Next page"
            disabled={pageNumber === pageCount}
            icon="arrow-right"
            matchFormSize
            onClick={() => setPageNumber((current) => Math.min(pageCount, current + 1))}
            size="sm"
            tooltip="Next page"
            variant="subtle"
          />
        </Flex>
      )}
    </Flex>
  )
}
