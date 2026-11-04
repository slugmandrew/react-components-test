import DOMPurify from "dompurify"
import { FC, useEffect, useRef } from "react"
import { MessageBox } from "../MessageBox/MessageBox"
import classes from "./DocumentViewer.module.css"
import { useBlobText } from "components/DocumentViewer/markup"

type MarkupViewerProps = {
  blob: Blob
  contentType: string
}

export const MarkupViewer: FC<MarkupViewerProps> = ({ blob, contentType }) => {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const { readError, text } = useBlobText(blob)

  useEffect(() => {
    const iframeDocument = iframeRef.current?.contentDocument
    if (!iframeDocument) return

    iframeDocument.open(contentType, "replace")
    iframeDocument.write(
      DOMPurify.sanitize(text ?? "", {
        FORBID_ATTR: ["href", "xlink:href", "type"],
        FORBID_TAGS: ["button", "input", "script"],
        SANITIZE_NAMED_PROPS: true,
        WHOLE_DOCUMENT: true,
      }),
    )
    iframeDocument.close()
  }, [contentType, text])

  if (readError) return <MessageBox title="Unable to preview document">The document could not be read.</MessageBox>

  return <iframe className={classes.markupFrame} ref={iframeRef} sandbox="allow-same-origin" title="Document preview" />
}
